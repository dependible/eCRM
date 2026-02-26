#!/bin/bash
# Render all scenes in parallel and join with FFmpeg

set -e

OUT_DIR="out/scenes"
mkdir -p $OUT_DIR

echo "🎬 Rendering scenes in parallel..."

# Render all scenes
npx remotion render scene-01-problem $OUT_DIR/scene-01.mp4 --codec h264 &
npx remotion render scene-02-tragedy $OUT_DIR/scene-02.mp4 --codec h264 &
npx remotion render scene-03-fomo $OUT_DIR/scene-03.mp4 --codec h264 &
npx remotion render scene-04-divine $OUT_DIR/scene-04.mp4 --codec h264 &
npx remotion render scene-05-solution $OUT_DIR/scene-05.mp4 --codec h264 &
npx remotion render scene-06-features $OUT_DIR/scene-06.mp4 --codec h264 &
npx remotion render scene-07-cta $OUT_DIR/scene-07.mp4 --codec h264 &

# Wait for all renders to complete
wait

echo "✅ All scenes rendered!"
echo "🔗 Joining scenes with FFmpeg..."

# Create concat file
cat > $OUT_DIR/concat.txt << EOF
file 'scene-01.mp4'
file 'scene-02.mp4'
file 'scene-03.mp4'
file 'scene-04.mp4'
file 'scene-05.mp4'
file 'scene-06.mp4'
file 'scene-07.mp4'
EOF

# Join with FFmpeg
ffmpeg -y -f concat -safe 0 -i $OUT_DIR/concat.txt -c copy out/dependify-demo.mp4

echo "✨ Done! Output: out/dependify-demo.mp4"
