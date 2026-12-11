<#
.SYNOPSIS
  Exports Crosserator data from SQL Server to JSON files for import-export.ts.

.DESCRIPTION
  Step 1 of the migration (step 2: npm run db:import, step 3: npm run db:verify).
  Writes one JSON file per table, plus snapshots of the old SQL Server views that
  verify-import.ts compares against the new SQLite queries.

  Uses Windows authentication. For production, first restore the Azure .bacpac into
  local SQL Server, then point -Database at the restored copy.

.EXAMPLE
  npm run db:export
  powershell -File scripts/export-mssql.ps1 -Server localhost -Database CrosseratorProd
#>
param(
	[string]$Server = 'localhost',
	[string]$Database = 'CrosseratorDb',
	[string]$OutDir = (Join-Path $PSScriptRoot '..\data\export')
)

$ErrorActionPreference = 'Stop'

$tables = [ordered]@{
	# Display names are stored as Identity claims in the old database.
	'users'          = "SELECT u.Id, u.Email, u.UserName,
	                           (SELECT TOP 1 c.ClaimValue FROM AspNetUserClaims c
	                             WHERE c.UserId = u.Id AND c.ClaimType = 'DisplayName') AS DisplayName
	                      FROM AspNetUsers u ORDER BY u.Id"
	'plants'         = 'SELECT * FROM Plants ORDER BY PlantId'
	'crosses'        = 'SELECT * FROM Crosses ORDER BY CrossId'
	'plant_pictures' = 'SELECT * FROM PlantPictures ORDER BY Id'
}

# Snapshots of the old views, used only to verify the new queries.
$views = [ordered]@{
	'view_PlantDetail'      = 'SELECT * FROM PlantDetail ORDER BY PlantId'
	'view_CrossStats'       = 'SELECT * FROM CrossStats ORDER BY UserId, GenusId, CrossNumberYear'
	'view_SeedPlantStats'   = 'SELECT * FROM SeedPlantStats ORDER BY UserId, GenusId'
	'view_SeedCrossBrief'   = 'SELECT * FROM SeedCrossBrief ORDER BY CrossId'
	'view_SeedCrossSummary' = 'SELECT * FROM SeedCrossSummary WHERE CrossId IS NOT NULL ORDER BY CrossId'
}

function Invoke-JsonQuery([System.Data.SqlClient.SqlConnection]$Connection, [string]$Sql) {
	$cmd = $Connection.CreateCommand()
	$cmd.CommandText = "$Sql FOR JSON PATH, INCLUDE_NULL_VALUES"
	$cmd.CommandTimeout = 600
	$sb = New-Object System.Text.StringBuilder
	$reader = $cmd.ExecuteReader()
	try {
		# FOR JSON output arrives split across rows.
		while ($reader.Read()) { [void]$sb.Append($reader.GetString(0)) }
	} finally { $reader.Close() }
	if ($sb.Length -eq 0) { return '[]' }
	return $sb.ToString()
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$OutDir = (Resolve-Path $OutDir).Path

$connection = New-Object System.Data.SqlClient.SqlConnection(
	"Server=$Server;Database=$Database;Integrated Security=True;TrustServerCertificate=True")
$connection.Open()
try {
	$counts = [ordered]@{}
	foreach ($entry in ($tables.GetEnumerator() + $views.GetEnumerator())) {
		$json = Invoke-JsonQuery $connection $entry.Value
		[System.IO.File]::WriteAllText((Join-Path $OutDir "$($entry.Key).json"), $json, $utf8NoBom)
		# Windows PowerShell returns a JSON array as one object, so take .Count of it directly.
		$counts[$entry.Key] = (ConvertFrom-Json $json).Count
		'{0,-24} {1,6} rows' -f $entry.Key, $counts[$entry.Key]
	}

	$manifest = [ordered]@{
		exportedAt = (Get-Date).ToUniversalTime().ToString('o')
		server     = $Server
		database   = $Database
		counts     = $counts
	}
	[System.IO.File]::WriteAllText((Join-Path $OutDir 'manifest.json'),
		(ConvertTo-Json $manifest -Depth 3), $utf8NoBom)
	"Export written to $OutDir"
} finally {
	$connection.Close()
}
