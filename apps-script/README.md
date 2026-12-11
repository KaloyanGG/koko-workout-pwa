# Google Apps Script backend

`Code.gs` mirrors the deployed spreadsheet REST-like endpoint. Only the private spreadsheet ID is replaced with a placeholder; the synchronization logic is unchanged. The token is retrieved from Script Properties.

## Configuration
1. Create a Google Apps Script project bound to your test spreadsheet.
2. Paste `Code.gs` into the editor and replace `TEST_SPREADSHEET_ID` with your spreadsheet ID.
3. Confirm the tab name and sheet layout match the constants and permitted ranges.
4. In Project settings → Script properties, set `SYNC_TOKEN` to a long random secret. Never commit this value.
5. Deploy the script as a web app. Configure the Worker environment's `SYNC_URL` to the deployment URL and `SYNC_TOKEN` to the identical secret. Keep these values server-side.

The script handles read, validated write, deletion, conflict checking, and locking. The GitHub mirror does not deploy Apps Script automatically.