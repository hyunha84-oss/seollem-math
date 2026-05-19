import { google } from 'googleapis';
import { Readable } from 'stream';

function getOAuth2Client() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );

  if (process.env.GOOGLE_REFRESH_TOKEN) {
    oauth2Client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  }

  return oauth2Client;
}

export function getAuthUrl(): string {
  const oauth2Client = getOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/drive.file'],
    prompt: 'consent',
  });
}

export async function exchangeCodeForTokens(code: string) {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

async function getOrCreateFolder(drive: ReturnType<typeof google.drive>, parentId: string | null, name: string): Promise<string> {
  const query = parentId
    ? `name='${name}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`
    : `name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;

  const res = await drive.files.list({ q: query, fields: 'files(id, name)' });
  if (res.data.files && res.data.files.length > 0) {
    return res.data.files[0].id!;
  }

  const folder = await drive.files.create({
    requestBody: {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: parentId ? [parentId] : [],
    },
    fields: 'id',
  });
  return folder.data.id!;
}

export async function uploadToDrive(
  unitName: string,
  files: { name: string; content: string | Buffer; mimeType: string }[],
) {
  const oauth2Client = getOAuth2Client();
  const drive = google.drive({ version: 'v3', auth: oauth2Client });

  const rootFolderId = await getOrCreateFolder(drive, null, '설렘수학');
  const unitFolderId = await getOrCreateFolder(drive, rootFolderId, unitName);

  const uploaded: { name: string; id: string; webViewLink: string }[] = [];

  for (const file of files) {
    const buffer = typeof file.content === 'string' ? Buffer.from(file.content, 'utf-8') : file.content;
    const stream = Readable.from(buffer);

    const res = await drive.files.create({
      requestBody: {
        name: file.name,
        parents: [unitFolderId],
      },
      media: { mimeType: file.mimeType, body: stream },
      fields: 'id, webViewLink',
    });

    uploaded.push({
      name: file.name,
      id: res.data.id!,
      webViewLink: res.data.webViewLink || '',
    });
  }

  return uploaded;
}
