using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;

namespace Crosserator.ImgProc
{
	public static class Resizer
	{
		public static Image ResizeImage(Image imgIn, Size size, bool preserveAspectRatio = true)
		{
			int newWidth, newHeight;

			if (preserveAspectRatio)
			{
				double
					originalWidth = imgIn.Width,
					originalHeight = imgIn.Height,
					sizeWidth = size.Width,
					sizeHeight = size.Height;


				double
					percentWidth = sizeWidth / originalWidth,
					percentHeight = sizeHeight / originalHeight,
					percent = percentHeight < percentWidth ? percentHeight : percentWidth;

				newWidth = Convert.ToInt32(originalWidth * percent);
				newHeight = Convert.ToInt32(originalHeight * percent);
			}
			else
			{
				newWidth = size.Width;
				newHeight = size.Height;
			}

			var newImage = new Bitmap(newWidth, newHeight);

			using (Graphics graphicsHandle = Graphics.FromImage(newImage))
			{
				graphicsHandle.InterpolationMode = InterpolationMode.HighQualityBicubic;
				graphicsHandle.DrawImage(imgIn, 0, 0, newWidth, newHeight);
			}

			return newImage;
		}

		public static Image ShrinkIfTooLarge(Image imgIn, Size maxSize)
		{
			double
				resizeFactor = 1.0d,
				dWidth = imgIn.Width,
				dHeight = imgIn.Height,
				maxSizeWidth = maxSize.Width,
				maxSizeHeight = maxSize.Height;

			int newWidth, newHeight;

			resizeFactor = Math.Max(dWidth / maxSizeWidth, dHeight / maxSizeHeight);

			if (resizeFactor <= 1.0d)
				return imgIn;

			newWidth = Convert.ToInt32(dWidth / resizeFactor);
			newHeight = Convert.ToInt32(dHeight / resizeFactor);

			var newImage = new Bitmap(newWidth, newHeight);

			using (Graphics graphicsHandle = Graphics.FromImage(newImage))
			{
				graphicsHandle.InterpolationMode = InterpolationMode.HighQualityBicubic;
				graphicsHandle.DrawImage(imgIn, 0, 0, newWidth, newHeight);
			}

			return newImage;
		}

		public static Image ShrinkIfTooLarge(Image imgIn, int maxWidth = 1200, int maxHeight = 900)
		{
			return ShrinkIfTooLarge(imgIn, new Size(maxWidth, maxHeight));
		}


		public static Image CreateThumbnail(Image imgIn, int sideLength, bool cropToCenter = true)
		{
			int
				originalWidth = imgIn.Width,
				originalHeight = imgIn.Height,
				originalMax = (originalWidth > originalHeight) ? originalWidth : originalHeight,
				srcX = 0,
				srcY = 0,
				destX = 0,
				destY = 0;

			Rectangle srcRect, destRect;
			int sqLength;


			var newImage = new Bitmap(sideLength, sideLength);

			if (originalMax < sideLength)
			{
				// goto compute destX, destY
			}


			if (cropToCenter && (originalMax > sideLength))
			{
				bool trimWidth = originalWidth > originalHeight;
				sqLength = trimWidth ? originalHeight : originalWidth;

				if (trimWidth)
					srcX = (originalWidth - originalHeight) / 2;
				else
					srcY = (originalHeight - originalWidth) / 2;

				srcRect = new Rectangle(srcX, srcY, sqLength, sqLength);
				destRect = new Rectangle(destX, destY, sqLength, sqLength);
			}
			else
			{
				bool padWidth = originalWidth < originalHeight;
				sqLength = originalMax;

				if (padWidth)
					destX = (originalHeight - originalWidth) / 2;
				else
					destY = (originalWidth - originalHeight) / 2;

				srcRect = new Rectangle(srcX, srcY,originalWidth, originalHeight);
				destRect = new Rectangle(destX, destY, originalWidth, originalHeight);
			}

			using (Bitmap tempCanvas = new Bitmap(sqLength, sqLength))
			{
				using (Graphics g1 = Graphics.FromImage(tempCanvas))
				{
					g1.DrawImage(imgIn, destRect, srcRect, GraphicsUnit.Pixel);
				}

				using (Graphics g = Graphics.FromImage(newImage))
				{
					g.Clear(Color.White);
					g.InterpolationMode = InterpolationMode.HighQualityBicubic;
					g.DrawImage(tempCanvas, 0, 0, sideLength, sideLength);
				}
			}

			return newImage;
		}

	}
}
