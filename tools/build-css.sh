#!/bin/sh
# Rebuilds frontend/tailwind.css for the public pages.
# If you changed tools/course-content/, run tools/build-courses.js first.
# Run it from anywhere after adding new Tailwind classes to one of the files below.
set -e
cd "$(dirname "$0")/../frontend"
printf '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' |
  npx --yes tailwindcss@3.4.17 -i - -o tailwind.css --minify \
    --content './index.html,./contact.html,./script.js,./*-course.html,./projects.html,./*-notes.html,./blog/*.html,../backend/routes/growtell.js'
