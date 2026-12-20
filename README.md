# Clear Air Window — Admin Web Portal (`admin-portal`)

Separate React + TypeScript + Vite + Tailwind CSS administration dashboard connected directly to the existing Flask Backend (`../Backend`, `/api/v1`).

## Setup & Run

1. **Install dependencies**
   ```powershell
   cd d:\Clear_air_window\admin-portal
   npm.cmd install
   ```

2. **Environment Configuration**
   `.env` is preconfigured for local development:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api/v1
   ```
   Copy `.env.example` for other environments and point to your HTTPS production Flask URL.

3. **Start the Flask Backend** (on port `5000`)
   ```powershell
   cd d:\Clear_air_window\Backend
   & "d:\Clear_air_window\Five-Engine\.venv\Scripts\python.exe" run.py
   ```

4. **Start the Admin Portal**
   ```powershell
   cd d:\Clear_air_window\admin-portal
   npm.cmd run dev
   ```
   Open `http://localhost:5173` and sign in with an **Admin** account (Captain, Coach, and Player roles are rejected).

5. **Production Build**
   ```powershell
   npm.cmd run build
   ```

## Sample Admin Credentials (if live Atlas sample data was loaded)
- Email: `admin@clearairwindow.in`
- Password: `Admin@12345`

*(Rotate or remove sample accounts before production deployment.)*

## Documentation
- [Admin API Integration Contract](docs/API_INTEGRATION.md)
