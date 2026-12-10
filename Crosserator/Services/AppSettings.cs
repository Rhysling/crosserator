using System;

namespace Crosserator.Services
{
    public static class AppSettings
    {
        private static string _connectionString;
        public static string ConnectionString =>
            _connectionString ??= (IsProduction ? GetRequiredEnv("CROSSERATOR_DB_PROD") : "Server=localhost;Database=CrosseratorDb;Trusted_Connection=True;TrustServerCertificate=True");

        private static string _mailgunAuthValue;
        public static string MailgunAuthValue =>
            _mailgunAuthValue ??= GetRequiredEnv("MAILGUN_AUTH_VALUE");

        private static string _mailgunFromDomain;
        public static string MailgunFromDomain =>
            _mailgunFromDomain ??= GetRequiredEnv("MAILGUN_FROM_DOMAIN");

        private static string _mailgunFromAddress;
        public static string MailgunFromAddress =>
            _mailgunFromAddress ??= GetRequiredEnv("MAILGUN_FROM_ADDRESS");

        private static bool? _isProduction;
        public static bool IsProduction
        {
            get
            {
                _isProduction ??= bool.Parse(GetRequiredEnv("IS_PRODUCTION"));
                return _isProduction.Value;
            }
            set => _isProduction = value;
        }

        private static int? _buildNumber;
        public static int BuildNumber
        {
            get
            {
                if (_buildNumber == null)
                {
                    string val = Environment.GetEnvironmentVariable("BUILD_NUMBER");
                    _buildNumber = val != null ? int.Parse(val) : -1;
                }
                return _buildNumber.Value;
            }
        }

        private static string _apPath;
        public static string ApPath =>
            _apPath ??= GetRequiredEnv("AP_PATH");

        private static string _plantPicFilePath;
        public static string PlantPicFilePath =>
            _plantPicFilePath ??= GetRequiredEnv("PLANT_PIC_FILE_PATH");

        private static string GetRequiredEnv(string name)
        {
            var value = Environment.GetEnvironmentVariable(name);
            if (value == null)
                throw new InvalidOperationException($"Environment variable '{name}' is required but not set.");
            return value;
        }
    }
}
