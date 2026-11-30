#!/bin/bash
# Compile Sass → css/app.css (compressed)
npx sass --watch _sass/app.scss:css/app.css --style compressed --no-source-map
