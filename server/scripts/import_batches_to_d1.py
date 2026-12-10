import subprocess
import sys
import time

parts = list(range(8, 19))
print(f"Starting sequential D1 import for parts {parts[0]} through {parts[-1]} (Total: {len(parts) * 5000} records)...")

for part in parts:
    filename = f"./seed_uspto_part_{part}.sql"
    print(f"\n[Part {part}/18] Importing {filename} into Cloudflare D1...")
    
    cmd = [
        "npx", "wrangler", "d1", "execute", "dropguard_trademark_db",
        "--remote",
        f"--file={filename}",
        "--yes"
    ]
    
    start_t = time.time()
    retry_count = 0
    success = False
    
    while retry_count < 3 and not success:
        proc = subprocess.run(cmd, cwd="server", capture_output=True, text=True)
        if proc.returncode == 0:
            elapsed = time.time() - start_t
            print(f"✓ Part {part} imported successfully in {elapsed:.1f}s.")
            success = True
        else:
            retry_count += 1
            print(f"⚠ Attempt {retry_count} failed for part {part}: {proc.stderr[:100]}")
            time.sleep(3)
            
    if not success:
        print(f"❌ Failed to import part {part} after 3 attempts.")
        sys.exit(1)

print("\n🎉 All remaining batches successfully imported into Cloudflare D1!")
