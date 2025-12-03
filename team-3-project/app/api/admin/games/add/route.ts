import { writeFile } from 'fs/promises';
import { join } from 'path';
import { NextRequest, NextResponse } from 'next/server';
import {randomUUID} from "node:crypto";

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
        // Extract file from form data
        const formData = await req.formData();
        const file = formData.get('file') as File;

        // Validate file upload
        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Get file extension from uploaded file
        const extension = file.name.split('.').pop()?.toLowerCase() || 'png';

        // Generate random filename using UUID
        // https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID
        const randomName = randomUUID();
        const filename = `${randomName}.${extension}`;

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