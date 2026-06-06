using System;
using Shouldly;

namespace Crosserator.Tests
{
	public class SampleTests
	{
		public void Example_ShouldAdd()
		{
			int i = 1 + 2;
			i.ShouldBe(3);
		}
	}
}
