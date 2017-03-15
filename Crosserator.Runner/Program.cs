using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Crosserator.Runner
{
	class Program
	{
		static void Main(string[] args)
		{
			//Scenarios.ComparePicDbToFiles();
			Scenarios.TestTransformingVariousPhotos();

			Console.WriteLine("Done.");
			Console.ReadKey();
		}
	}
}
