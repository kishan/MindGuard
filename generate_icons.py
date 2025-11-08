#!/usr/bin/env python3
"""
Simple icon generator for the Chrome extension.
Creates basic PNG icons with color-coded sections.
"""

import struct
import zlib


def create_png(width, height, pixels):
    """
    Create a PNG file from pixel data.
    pixels: list of (r, g, b, a) tuples for each pixel
    """
    def png_chunk(chunk_type, data):
        chunk_data = chunk_type + data
        crc = zlib.crc32(chunk_data) & 0xffffffff
        return struct.pack(">I", len(data)) + chunk_data + struct.pack(">I", crc)

    # PNG signature
    png_data = b'\x89PNG\r\n\x1a\n'

    # IHDR chunk
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png_data += png_chunk(b"IHDR", ihdr)

    # IDAT chunk (image data)
    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'  # Filter type
        for x in range(width):
            idx = y * width + x
            if idx < len(pixels):
                r, g, b, a = pixels[idx]
            else:
                r, g, b, a = (255, 255, 255, 0)
            raw_data += struct.pack("BBBB", r, g, b, a)

    compressed = zlib.compress(raw_data, 9)
    png_data += png_chunk(b"IDAT", compressed)

    # IEND chunk
    png_data += png_chunk(b"IEND", b"")

    return png_data


def create_icon(size):
    """Create a color-coded icon"""
    pixels = []

    # Colors
    blue_bg = (29, 78, 216, 255)  # Background blue
    red = (239, 68, 68, 255)
    yellow = (234, 179, 8, 255)
    green = (34, 197, 94, 255)
    white = (255, 255, 255, 255)

    for y in range(size):
        for x in range(size):
            # Create circular background
            center = size / 2
            dist = ((x - center) ** 2 + (y - center) ** 2) ** 0.5
            radius = size / 2 - 2

            if dist > radius:
                # Outside circle - transparent or white border
                if dist < size / 2:
                    pixels.append(white)
                else:
                    pixels.append((255, 255, 255, 0))
            else:
                # Inside circle - blue background with color bars
                bar_height = size / 4
                margin = size / 4

                if margin <= y < margin + bar_height / 3:
                    # Red bar
                    if margin <= x < size - margin:
                        pixels.append(red)
                    else:
                        pixels.append(blue_bg)
                elif margin + bar_height / 3 <= y < margin + 2 * bar_height / 3:
                    # Yellow bar
                    if margin <= x < size - margin:
                        pixels.append(yellow)
                    else:
                        pixels.append(blue_bg)
                elif margin + 2 * bar_height / 3 <= y < margin + bar_height:
                    # Green bar
                    if margin <= x < size - margin:
                        pixels.append(green)
                    else:
                        pixels.append(blue_bg)
                else:
                    pixels.append(blue_bg)

    return pixels


def main():
    """Generate all icon sizes"""
    sizes = [16, 48, 128]

    for size in sizes:
        print(f"Generating {size}x{size} icon...")
        pixels = create_icon(size)
        png_data = create_png(size, size, pixels)

        filename = f"icons/icon{size}.png"
        with open(filename, 'wb') as f:
            f.write(png_data)

        print(f"Created {filename}")

    print("\nAll icons generated successfully!")


if __name__ == "__main__":
    main()
