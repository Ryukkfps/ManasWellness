import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";

const contentTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;
    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    const fullPath = path.resolve(uploadsDir, ...pathSegments);

    // Security: Prevent directory traversal
    if (!fullPath.startsWith(uploadsDir + path.sep)) {
      return NextResponse.json({ error: "Invalid path" }, { status: 403 });
    }

    const info = await stat(fullPath).catch(() => null);
    if (!info?.isFile()) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const size = info.size;
    const contentType = contentTypes[path.extname(fullPath).toLowerCase()] || 'application/octet-stream';
    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Accept-Ranges': 'bytes',
      'X-Content-Type-Options': 'nosniff',
    };

    // Videos need Range support: browsers use it to seek, and Safari won't
    // play a video from a server that ignores it.
    const rangeHeader = request.headers.get('range');
    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (!match || (!match[1] && !match[2])) {
        return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
      }
      let start: number;
      let end: number;
      if (match[1]) {
        start = parseInt(match[1], 10);
        end = match[2] ? Math.min(parseInt(match[2], 10), size - 1) : size - 1;
      } else {
        // Suffix range: "bytes=-500" is the last 500 bytes.
        start = Math.max(0, size - parseInt(match[2], 10));
        end = size - 1;
      }
      if (start >= size || start > end) {
        return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
      }
      const stream = Readable.toWeb(createReadStream(fullPath, { start, end })) as ReadableStream;
      return new Response(stream, {
        status: 206,
        headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
      });
    }

    const stream = Readable.toWeb(createReadStream(fullPath)) as ReadableStream;
    return new Response(stream, { status: 200, headers: { ...headers, 'Content-Length': String(size) } });
  } catch (error) {
    console.error("Error serving file:", error);
    return NextResponse.json({ error: "Failed to serve file" }, { status: 500 });
  }
}
