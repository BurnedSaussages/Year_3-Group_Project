import { writeFile } from 'fs/promises';
import { join } from 'path';
import { NextRequest, NextResponse } from 'next/server';

/**
 * File Upload API Endpoint
 *
 * https://www.pronextjs.dev/workshops/pro-next-js-workshop-hl06z/file-uploads-in-next-js-app-router-apps-vqozo
 *
 * Handles thumbnail image uploads for games.
 * Saves files to the /public directory with sanitized filenames.
 *
 * Route: POST /api/upload
 *
 * @param {NextRequest} req - The incoming request with file and title
 * @returns {Promise<NextResponse>} JSON response with filename or error
 *
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
    try {
        // Extract file and title from form data
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const title = formData.get('title') as string;

        // Validate file upload
        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // Validate game title has been input (needed for filename)
        if (!title) {
            return NextResponse.json({ error: 'No title provided' }, { status: 400 });
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Get file extension from uploaded file
        const extension = file.name.split('.').pop()?.toLowerCase() || 'png';

        // Use title as-is with proper capitalization and spaces
        // Only remove truly problematic characters like / \ : * ? " < > |
        const sanitizedTitle = title
            .replace(/[/\\:*?"<>|]/g, '')
            .trim();

        // Create file name: "Game Name.jpg" (keeps capitalization and spaces)
        // This matches the homepage setup.
        const filename = `${sanitizedTitle}.${extension}`;

        // Save to public directory
        const filepath = join(process.cwd(), 'public', filename);

        // Write file
        await writeFile(filepath, buffer);

        // Return success response
        return NextResponse.json({
            success: true,
            filename: filename,
            message: 'File uploaded successfully'
        });

    } catch (error) {
        // Log and return error response
        console.error('Error uploading file:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}