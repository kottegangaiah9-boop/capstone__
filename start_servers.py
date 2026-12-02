import subprocess
import sys
import os
import time

base_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.join(base_dir, 'backend')
frontend_dir = os.path.join(base_dir, 'frontend')

env = os.environ.copy()
env['PYTHONPATH'] = backend_dir

print(f"Starting Flask backend in {backend_dir}...")
backend_proc = subprocess.Popen(
    [sys.executable, 'run.py'],
    cwd=backend_dir,
    env=env
)

print(f"Starting Vite frontend in {frontend_dir}...")
npm_bin = 'npm.cmd' if os.name == 'nt' else 'npm'
frontend_proc = subprocess.Popen(
    [npm_bin, 'run', 'dev'],
    cwd=frontend_dir
)

print(f"Servers started: Backend PID={backend_proc.pid}, Frontend PID={frontend_proc.pid}")
print("Frontend URL: http://localhost:3000")
print("Backend API URL: http://localhost:5000")

try:
    while True:
        time.sleep(1)
        if backend_proc.poll() is not None:
            print(f"Backend stopped with code {backend_proc.poll()}")
            break
        if frontend_proc.poll() is not None:
            print(f"Frontend stopped with code {frontend_proc.poll()}")
            break
except KeyboardInterrupt:
    print("Stopping servers...")
finally:
    for proc in [backend_proc, frontend_proc]:
        if proc.poll() is None:
            proc.terminate()
