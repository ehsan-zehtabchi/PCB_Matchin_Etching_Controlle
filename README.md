# Etching Control Pro V4.3 — Easy temperature calibration

Complete update of the supplied V4.2 Wi-Fi Manager archive. Same pin mapping, pump PWM and soft-start, heater/PID, fans, buzzer, local Wi-Fi manager, MQTT and cloud animation/audio. No new Arduino libraries beyond the V4.2 dependencies: ESP32 Arduino Core 3.x, ArduinoJson 7, PubSubClient, OneWire, DallasTemperature, LiquidCrystal_I2C. Preferences is part of the ESP32 core.

## Install once

1. Back up your currently working sketch and GitHub HTML. Extract this ZIP and open `EtchingController_PWM_V4_3/EtchingController_PWM_V4_3.ino` in Arduino IDE. Keep all headers in that directory.
2. Restore your private MQTT password in `mqtt_config.h` (`CLOUD_PASSWORD`), and your current private AP password in the `.ino` (`AP_PASS`). If still using the known legacy AP password, change it to a unique strong password. Do not put credentials in the public HTML. Saved Wi-Fi profiles are retained if you do not erase flash. The optional fallback Wi-Fi credentials can remain placeholders when already provisioned.
3. Check `pump_config.h`. The supplied commissioning lock remains false; restore a previously validated configuration only after pump/driver/wiring/protections have been verified. No hardware pin changes.
4. Physically isolate heater and pump power. Select the ESP32 board and port, Verify and Upload. Leave Arduino IDE's Erase All Flash Before Sketch Upload disabled to preserve NVS. Heater and pump boot OFF.
5. Join the ESP32 AP `EtchingController` and open `http://192.168.4.1/`. Test calibration locally first. Wi-Fi setup remains `http://192.168.4.1/wifi`.
6. Replace GitHub `index.html` with `cloud/index.html` (also provided as a standalone HTML download). The existing manifest, service worker and icons are unchanged. If missing, upload all five cloud files. The existing URL/QR code stay the same. Reload the installed app or browser after deployment; the title must say V4.3. Enter your existing MQTT web login. No broker ACL changes.

## Calibrate & Save

- Use a separate stirred water bath near 27 C, a verified reference thermometer and the DS18B20 at the same immersion depth. Physically disconnect heater and pump power; wait for thermal equilibrium. Five stable samples are only a short-term stability check, not proof of equilibrium.
- Open Temperature calibration. The raw and corrected readings are separate. The rolling five-sample average is continuously collected (about five seconds after first valid readings). Wait for Ready.
- Enter the simultaneous reference thermometer reading, not the desired process setpoint. Press Calibrate & Save and confirm power isolation. No calibration mode, manual coefficients or capture step.
- Firmware checks fresh valid sensor, no fault, no Wi-Fi operation, stable raw readings (span <=0.1875 C), reference and captured average within 20–29 C and below active safety limit, captured average within 0.0625 C of current rolling average, and offset within +/-0.5 C. It calculates `offset = reference - captured raw average`, sets gain to 1, stops both loads, commits the record to NVS, closes/reopens read-only and verifies the record before applying and acknowledging it. Both loads stay OFF until explicitly re-armed. Raw OR corrected overtemperature protection remains unchanged.
- The UI displays the controller's rejection or write error beside the button. On acknowledgement it waits for matching live saved coefficients. It never sets the displayed temperature to a fake value. The corrected instantaneous temperature may differ slightly from the reference because the offset is based on the rolling average.
- Example: raw average 26.625 C, reference 27.000 C -> offset +0.375 C. Later raw 25.000 C -> corrected 25.375 C. It saves the correction, not a fixed temperature.
- Verify at another temperature, then power-cycle with loads isolated. Check that Active offset and saved in ESP32 memory are still displayed. Reset calibration stores gain=1 and offset=0 (fresh sensor/no active fault required). Reinstall the probe and restore power only after checking safety and outputs.

## If calibration still fails

- Old firmware: V4.3 cloud page requires `cv=2`. Upload the matching firmware and refresh. Old V4.2 calibration commands are explicitly rejected.
- Offset exceeds +/-0.5 C: compare the two probes in a stirred bath and check reference accuracy; do not force a larger correction. This limit is retained from V4.2. A larger discrepancy may indicate a bad probe or measurement setup.
- Wait for stable readings: wait for thermal equilibrium. If the temperature changed before the command arrived, enter the current reference and try again.
- Active fault or overtemperature: address the cause and wait for safe recovery. No calibration command overrides a fault. A bad NVS record at boot or write/read-back failure latches a permanent fault; inspect the serial log. Do not erase all flash as a first troubleshooting step (it would also erase Wi-Fi profiles). NVS recovery may require servicing the device.
- No acknowledgement: try the local dashboard, inspect the active offset and serial log before retrying. MQTT command acknowledgement is not proof of actual hydraulic or thermal performance. `[CAL] Loaded:` and `[CAL] Verified NVS:` messages identify successful load/save; fault messages distinguish open/write/reopen/verify failures.

## Compatibility and design decisions

- Existing `tempcal` namespace and `record` layout unchanged, so previous valid calibration survives a normal upload. Existing two-point gain is still read and applied until you save a new one-point calibration or reset. No two-point editor in V4.3. The Wi-Fi `etchwifi` namespace is unchanged.
- Local HTTP POST `/set?ct=...&cb=...` and MQTT settings `{ct,cb}` use the same firmware handler; reset `{cz:1}`. Existing status fields remain, `cv=2`, `cn` is now 0–5, `ca` raw average, `cr` span, `cp` verified saved record, `cs` storage status. No Wi-Fi credentials in MQTT.
- Calibration flash write is synchronous in the control loop, with heater and pump disarmed first. No hard real-time latency guarantee. Independent physical thermal protection and emergency stop remain necessary. Local HTTP and NVS are not independently encrypted; use a trusted private network, strong AP credentials, and do not expose the ESP32 HTTP server to the internet.
- See `V4_2_baseline_README.md` for Wi-Fi provisioning details (old calibration instructions in baseline files are superseded).

## Verification

## 🌐 Online Control Application

<a href="https://ehsan-zehtabchi.github.io/PCB_Matchin_Etching_Controlle/index.html">
  Launch Etching Control Pro
</a>

Monitor and control the PCB etching machine remotely, including temperature, PID settings, pump speed, cooling fans, temperature calibration, and real-time process visualization.

## 📡 Local Control

[Open Local ESP32 Dashboard](http://192.168.4.1/)

[Wi-Fi Network Manager](http://192.168.4.1/wifi)

For local access, connect to the EtchingController Wi-Fi network.

Passed native C++ math/pump/soft-start tests; mocked Preferences save/reopen/read-back/restart/failure tests; actual calibration command functions compiled with mocked hardware and transport; existing Wi-Fi manager mock; Chromium local and cloud UI tests (single-click save, rejection, reset, stability, version mismatch); Wi-Fi browser regression; JavaScript syntax checks. See tests/README.txt.

Not performed: full Arduino compile (Arduino CLI/core unavailable here), real flash power-cycle, actual ESP32 sensor, radio, MQTT, physical outputs or phone testing. The original cause of the reported failure is not established without the device's error/log. No GitHub deployment performed. Verify and test with power loads isolated.
