<div align="center">

# 💧 AquaPulse

### A prototype water-quality and filter-monitoring dashboard

ESP32 sensor readings · FastAPI + SQLite · React + TypeScript

![MicroPython](https://img.shields.io/badge/firmware-MicroPython-2B5B84?style=flat-square)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?style=flat-square)
![React](https://img.shields.io/badge/dashboard-React-61DAFB?style=flat-square)
![Prototype](https://img.shields.io/badge/status-prototype-orange?style=flat-square)

</div>

> [!IMPORTANT]
> AquaPulse is an **advisory prototype**. It does not control the purifier pump
> or water path. Filter-life estimates are experimental and must never replace
> manufacturer service guidance.

The prototype brings sensor readings, alerts, and an explicitly labelled
filter estimate together in one local dashboard.

| 🧪 Water quality | 📈 Trends | 🔔 Advisory alerts | 🧰 Filter estimate |
| --- | --- | --- | --- |
| TDS and temperature readings | Recorded readings and history | Salt-passage deviation | Configured volume and service interval |

## Contents

- [Project structure](#project-structure)
- [Run locally](#run-locally-windows-powershell)
- [Hardware wiring](#hardware-wiring-esp32-30-pin-devkit)
- [Install MicroPython firmware](#3-install-micropython-firmware-on-the-esp32)
- [Connect the ESP32](#4-connect-the-esp32-to-the-backend-over-usb-serial)
- [Frontend pages and sensor availability](#frontend-pages-and-sensor-availability)
- [API](#api)
- [ESP32 firmware](#esp32-firmware)
- [Tests and laptop analysis](#tests-and-laptop-analysis)

## Project structure

```text
prototype/
├── firmware/
│   ├── boot.py                Minimal MicroPython boot file
│   ├── main.py                MicroPython serial command loop
│   ├── core/                  Salt passage and clogging calculations
│   ├── drivers/               TDS, DS18B20 and indicator LED
│   ├── storage/               On-device CSV logger
│   └── tools/                 Laptop serial plot and reference analysis
├── backend/
│   ├── app/routes/           Versioned REST endpoints
│   ├── app/services/         Ingestion, serial and prediction logic
│   ├── app/database/         SQLite persistence
│   ├── app/schemas/          Request and response validation
│   └── tests/                Backend service tests
└── frontend/
    └── src/
        ├── assets/           Reserved for supplied images/icons
        ├── components/       Shared layout, cards and alerts
        ├── context/          Shared sensor data state
        ├── hooks/            Sensor data context hook
        ├── pages/            Dashboard, quality, filters, analytics, settings
        ├── services/         API service boundary
        ├── types/            Reserved for shared TypeScript contracts
        └── utils/            Formatting and measurement helpers
```

## Run locally (Windows PowerShell)

### 1. Start the backend

```powershell
cd prototype\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API is at `http://127.0.0.1:8000`; interactive API documentation is at
`http://127.0.0.1:8000/docs`.

### 2. Start the dashboard

Open another terminal:

```powershell
cd prototype\frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. Optional frontend configuration is in
`frontend/.env.local`:

```text
VITE_API_URL=http://127.0.0.1:8000/api/v1
```

The dashboard has routes for `/` (overview), `/water-quality`,
`/filter-monitoring`, `/analytics`, and `/settings`. Demo buttons submit
readings explicitly marked with `data_source: "demo"`; those values are not
sensor measurements.

## Hardware wiring (ESP32 30-pin DevKit)

Power everything off and unplug USB while wiring. Check the labels printed on
your particular board; the firmware uses GPIO numbers, so board labels `D34`,
`D4`, and `D25` must map to GPIO 34, GPIO 4, and GPIO 25 respectively.

| Component | Component pin / wire | ESP32 connection | Purpose |
| --- | --- | --- | --- |
| Analog TDS module | VCC | 3V3 | Powers the module at 3.3 V |
| Analog TDS module | GND | GND | Shared electrical reference |
| Analog TDS module | AOUT / Signal | GPIO 34 (D34) | Analog signal read by ESP32 ADC |
| DS18B20 probe | Red, usually VCC | 3V3 | Probe power; confirm wire colors for your probe |
| DS18B20 probe | Black, usually GND | GND | Probe ground |
| DS18B20 probe | Yellow, usually Data | GPIO 4 (D4) | OneWire data |
| 4.7 kΩ resistor | One end | GPIO 4 (D4) | Pulls the OneWire data line high |
| 4.7 kΩ resistor | Other end | 3V3 | Pull-up supply |
| External alert LED | Anode (long leg), through 330 Ω resistor | GPIO 25 (D25) | Fault indicator output |
| External alert LED | Cathode (short leg) | GND | LED return |

The 4.7 kΩ resistor goes **between Data/GPIO 4 and 3V3**, not in series with
the probe. The 330 Ω resistor must be in series with the LED; the listed
arrangement is GPIO 25 → resistor → LED anode, with the cathode to GND. Keep a
common ground between the ESP32 and both sensor modules.

GPIO 34 is an input-only ADC1 pin, which is suitable for the TDS analog output.
Power the TDS module from 3V3 as shown and verify its AOUT never exceeds the
ESP32's 3.3 V input limit. Keep the TDS circuit board and connector dry; only
immerse the probe tip, then rinse and dry it between test beakers. Do not
assume DS18B20 wire colors are universal.

### 3. Install MicroPython firmware on the ESP32

Flash a compatible ESP32 MicroPython build. Upload the workspace-root
`main.py` as the board's `main.py`; it is a self-contained firmware entry
point configured for TDS GPIO 34, DS18B20 GPIO 4, and LED GPIO 25. Also upload
`prototype/firmware/calibration.json` as `calibration.json`. The MicroPython
`onewire.py` and `ds18x20.py` driver modules must also be installed on the
board for DS18B20 readings; install them using Thonny's MicroPython package
manager or mpremote/mip. Without them the firmware continues with TDS but
prints that temperature is unavailable. Alternatively,
upload the organized files from `prototype/firmware/` to the board root and
use that folder's `main.py`; exclude `firmware/tools/`. Restart the board
with its serial console at **115200 baud**. The serial console prints status
messages. Commands are `a` (read feed), `b` (read permeate), and `f` (toggle
+25% injected feed error). Each command prints a human-readable status line
and a JSON telemetry line for the backend. The TDS scale in
`calibration.json` remains `1.0` until calibrated against the reference
meter. For the 500 ppm calibration solution, set
`tds_scale = reference_meter_ppm / uncalibrated_firmware_ppm`, then retest all
solutions and record the actual results.

### 4. Connect the ESP32 to the backend over USB serial

```powershell
$env:AQUAPULSE_SERIAL_PORT = "COM3"
uvicorn app.main:app --reload --port 8000
```

With the ESP32 connected, the backend automatically requests feed and permeate
readings every 15 seconds. The dashboard refreshes API data every five
seconds. Close other serial-monitor applications while the backend is running.
The firmware uses one TDS input, so it samples that same probe for both
commands; separate feed and permeate measurements require separate probes or
moving the probe between samples.

The default baud rate is `115200`; override it with
`AQUAPULSE_SERIAL_BAUD`. The backend stores readings in SQLite at
`backend/aquapulse.db` by default.

Optional backend settings:

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `AQUAPULSE_SERIAL_PORT` | unset | USB serial port; unset disables serial |
| `AQUAPULSE_SERIAL_BAUD` | `115200` | ESP32 serial baud rate |
| `AQUAPULSE_POLL_INTERVAL_SECONDS` | `15` | Interval between automatic feed/permeate reads |
| `AQUAPULSE_DATABASE` | `backend/aquapulse.db` | SQLite database path |
| `AQUAPULSE_CORS_ORIGINS` | localhost and 127.0.0.1 Vite origins | Comma-separated browser origins |
| `AQUAPULSE_FILTER_MAX_LITERS` | `5000` | Configured filter volume limit |
| `AQUAPULSE_FILTER_MAX_DAYS` | `180` | Configured maximum service interval |
| `AQUAPULSE_DAILY_USAGE_LITERS` | `20` | Assumed daily usage for advisory estimate |

Set filter limits to the manufacturer's specifications. The schedule starts
at the first recorded observation because filter installation dates are not
captured by this prototype.

## Frontend pages and sensor availability

The dashboard shows available TDS/temperature samples, salt passage, current
alerts, and a clearly labelled prototype filter estimate. The Water quality
page charts readings and lists their source. Analytics shows recorded trends;
it does not report accuracy without reference-meter samples. Settings exposes
serial commands and configuration guidance.

Turbidity, flow, pressure, cartridge testing, and validated filter-life
prediction are not integrated. Their UI displays **Pending** or **Not
available** instead of inventing measurements. Without flow data, the backend
cannot calculate measured throughput or a flow-based clogging trend. Its
remaining-life fallback uses configured volume, date, and assumed daily use;
that fallback is an unvalidated estimate, not a measured prediction.

## API

All routes use the `/api/v1` prefix:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Backend health |
| POST | `/sensors/readings` | Validate and store a reading |
| GET | `/sensors/latest` | Most recent reading (404 if empty) |
| GET | `/sensors/history?limit=100` | Up to 500 historical readings |
| GET | `/filters/status` | Advisory filter status and estimate |
| GET | `/alerts` | Current salt-passage alert |
| GET | `/device/status` | Serial configuration/connection state |
| POST | `/device/command` | Send supported `a`, `b`, or `f` command |

Example request (flow and pressure are omitted until sensors are installed):

```json
{
  "feed_tds": 245,
  "permeate_tds": 28,
  "temperature": 26.5,
  "fault_injected": false,
  "data_source": "device"
}
```

`data_source` is `device` for serial or directly supplied sensor records and
`demo` for dashboard-generated samples. The backend computes salt passage as
permeate TDS divided by feed TDS. Its baseline is the first non-injected pair;
a relative deviation greater than 15% raises an advisory fault.

## ESP32 firmware

The prototype firmware is MicroPython only. Its `config.py` pin assignments
match the wiring table above: TDS GPIO 34, DS18B20 GPIO 4, and LED GPIO 25.

Commands are `a` (read feed), `b` (read permeate), and `f` (toggle the
monitoring fault-injection flag). The firmware emits JSON lines containing
available TDS and temperature values; missing sensors are represented as
`null`, not invented measurements. The backend ignores human-readable status
lines. Fault injection increases the next feed reading by 25% and may light
the alert LED when the baseline deviation exceeds 15%; it never affects
purifier operation.

The TDS polynomial is approximate; calibrate it against a reference meter.
ADC voltage scaling depends on the ESP32 board and MicroPython build. If the
DS18B20 is disconnected, temperature is reported as `null` and the TDS
calculation uses the documented 25 °C compensation fallback. Desktop tests do
not verify operation on the physical board.

## Tests and laptop analysis

Run backend tests:

```powershell
cd prototype\backend
python -m pytest -q
```

Build and type-check the frontend:

```powershell
cd prototype\frontend
npm run build
```

Install optional laptop tooling:

```powershell
pip install -r firmware/tools/requirements.txt
```

Stop the backend serial reader before opening the serial plotter:

```powershell
python firmware/tools/plot_serial.py COM3
```

To measure TDS error, provide a CSV with `reference_tds` and `measured_tds`
columns:

```powershell
python firmware/tools/analyse_tables.py measurements.csv
```

The tool reports each sample's absolute percentage error and the mean
absolute percentage error. These are only as reliable as the paired
measurements supplied; no accuracy is claimed until tests use real reference
readings and certain documented conditions.
