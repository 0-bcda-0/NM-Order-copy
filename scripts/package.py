"""Build a WordPress ZIP with the stable nishman-order-copy plugin directory."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
plugin = root / 'nishman-order-copy'
output = root / 'dist' / 'nishman-order-copy-1.1.0.zip'
output.parent.mkdir(exist_ok=True)
with ZipFile(output, 'w', ZIP_DEFLATED) as archive:
    for file in sorted(plugin.rglob('*')):
        if file.is_file():
            archive.write(file, file.relative_to(root).as_posix())
with ZipFile(output) as archive:
    assert archive.testzip() is None
    assert len(archive.namelist()) == 4
print(output)
