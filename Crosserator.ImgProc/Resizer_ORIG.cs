using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Crosserator.ImgProc
{
	public class Resizer : IDisposable
	{
		private Image _oldImage;
		private Image _newImage;
		private System.IO.MemoryStream _memStream;
		private bool _isUsed = false;


		public Resizer(Image image)
		{
			_oldImage = image;
		}

		public Resizer(string imgFilePath)
		{
			_oldImage = Image.FromFile(imgFilePath);
		}

		public Resizer(byte[] bytes)
		{
			_memStream = new System.IO.MemoryStream(bytes);
			_oldImage = Image.FromStream(_memStream);
		}


		public Image ResizeImage(Size size, bool preserveAspectRatio = true)
		{
			TestIsUsed();

			int newWidth, newHeight;

			if (preserveAspectRatio)
			{
				double
					originalWidth = _oldImage.Width,
					originalHeight = _oldImage.Height,
					sizeWidth = size.Width,
					sizeHeight = size.Height;


				double
					percentWidth = sizeWidth / originalWidth,
					percentHeight = sizeHeight / originalHeight,
					percent = percentHeight < percentWidth ? percentHeight : percentWidth;

				newWidth = (int)(originalWidth * percent);
				newHeight = (int)(originalHeight * percent);
			}
			else
			{
				newWidth = size.Width;
				newHeight = size.Height;
			}

			_newImage = new Bitmap(newWidth, newHeight);

			using (Graphics graphicsHandle = Graphics.FromImage(_newImage))
			{
				graphicsHandle.InterpolationMode = InterpolationMode.HighQualityBicubic;
				graphicsHandle.DrawImage(_oldImage, 0, 0, newWidth, newHeight);
			}

			_isUsed = true;
			return _newImage;
		}

		public Image ShrinkIfTooLarge(Size maxSize)
		{
			TestIsUsed();

			double
				resizeFactor = 1.0d,
				dWidth = _oldImage.Width,
				dHeight = _oldImage.Height,
				maxSizeWidth = maxSize.Width,
				maxSizeHeight = maxSize.Height;

			int newWidth, newHeight;

			resizeFactor = Math.Max(dWidth / maxSizeWidth, dHeight / maxSizeHeight);

			if (resizeFactor <= 1.0d)
				return _oldImage;

			newWidth = (int)(dWidth / resizeFactor);
			newHeight = (int)(dHeight / resizeFactor);

			_newImage = new Bitmap(newWidth, newHeight);

			using (Graphics graphicsHandle = Graphics.FromImage(_newImage))
			{
				graphicsHandle.InterpolationMode = InterpolationMode.HighQualityBicubic;
				graphicsHandle.DrawImage(_oldImage, 0, 0, newWidth, newHeight);
			}

			_isUsed = true;
			return _newImage;
		}

		public Image ShrinkIfTooLarge(int maxWidth = 1200, int maxHeight = 900)
		{
			return ShrinkIfTooLarge(new Size(maxWidth, maxHeight));
		}


		public Image CreateThumbnail(int sideLength, bool cropToCenter = true)
		{
			TestIsUsed();

			int
				originalWidth = _oldImage.Width,
				originalHeight = _oldImage.Height,
				originalMax = (originalWidth > originalHeight) ? originalWidth : originalHeight,
				srcX = 0,
				srcY = 0,
				destX = 0,
				destY = 0;

			Rectangle srcRect, destRect;
			int sqLength;


			_newImage = new Bitmap(sideLength, sideLength);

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
					g1.DrawImage(_oldImage, destRect, srcRect, GraphicsUnit.Pixel);
				}

				using (Graphics g = Graphics.FromImage(_newImage))
				{
					g.Clear(Color.White);
					g.InterpolationMode = InterpolationMode.HighQualityBicubic;
					g.DrawImage(tempCanvas, 0, 0, sideLength, sideLength);
				}
			}

			_isUsed = true;
			return _newImage;
		}


		private void TestIsUsed()
		{
			if (_isUsed)
				throw new InvalidOperationException("Resizer operation can only run once on input image.");
		}


		bool _disposed;

		public void Dispose()
		{
			Dispose(true);
			GC.SuppressFinalize(this);
		}

		~Resizer()
		{
			Dispose(false);
		}

		protected virtual void Dispose(bool disposing)
		{
			if (_disposed)
				return;

			if (disposing)
			{
				// free other managed objects that implement, IDisposable only

				if (_oldImage != null)
					_oldImage.Dispose();

				if (_newImage != null)
					_newImage.Dispose();

				if (_memStream != null)
					_memStream.Dispose();
			}

			// Release any unmanaged objects. Set the object references to null
			_oldImage = null;
			_newImage = null;
			_memStream = null;

			_disposed = true;
		}
	}
}
