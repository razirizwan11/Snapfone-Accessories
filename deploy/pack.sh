#!/bin/bash
# Packs the shop for the VPS. Local products, photos and passwords (data/) are never included.
cd "$(dirname "$0")/.." && tar -czf deploy/shop.tar.gz *.html *.js *.css photos server && tar -tzf deploy/shop.tar.gz
