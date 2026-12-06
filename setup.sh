#!/usr/bin/env bash
# One-time setup in a fresh cloud session.
set -e
pip install --break-system-packages -q kokoro-onnx soundfile pycairo pillow numpy 2>&1 | grep -v -i warn || true
mkdir -p ~/models
[ -s ~/models/voices.bin ] || curl -sL -o ~/models/voices.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
[ -s ~/models/kokoro.onnx ] || curl -sL -o ~/models/kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
fc-list | grep -qi poppins || echo "WARNING: Poppins font missing"
which ffmpeg >/dev/null && echo "setup ok"
