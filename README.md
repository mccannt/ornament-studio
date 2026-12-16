# Ornament Studio

[Open the gallery](https://mccannt.github.io/ornament-studio/) to choose a design, preview it on a printer bed and download a multicolour 3MF or STL. For offline use, download [the standalone HTML file](https://github.com/mccannt/ornament-studio/raw/main/docs/index.html) and open it in a browser. The model generator, fonts and printer profiles are bundled into the file.

| Design | Personalization |
| --- | --- |
| [Christmas Truck](https://mccannt.github.io/ornament-studio/#truck) | Adjust the lettering and backing below the truck. Check for disconnected pieces. |
| [Ribbon Pine](https://mccannt.github.io/ornament-studio/#pine) | Choose classic or textured branches, a bow or star, and rounded pearls. The lettering avoids the pearls. |
| [PawPrints](https://mccannt.github.io/ornament-studio/#paw) | Choose snowflakes, hearts, stars or plain pads. Change the small heart, layer thicknesses and loop diameter independently. |
| [School Bus](https://mccannt.github.io/ornament-studio/#bus) | Names and monograms fit on the yellow panel. None restores the SCHOOL BUS lettering. |
| [Cable Ferry](https://mccannt.github.io/ornament-studio/#ferry) | The name fits on the hull. The raised ramps share their own filament assignment. |
| [Reeds Point Pub](https://mccannt.github.io/ornament-studio/#pub) | Customize the bottom ribbon while the pub name stays fixed. Four slots cover the entire design. |
| [Auvik Laptop](https://mccannt.github.io/ornament-studio/#auvik) | The logo stays on the screen. Put a name or monogram below the keyboard, or choose None to leave it blank. Four slots cover plum, lavender, gold and white. |

## Editing

Every design starts with James and the angled full-bed view. Reset design restores the default name. Reset view restores the camera without changing your lettering.

Select the heart on a card to add a favourite. The gallery can also show recently opened designs. The gallery previews show the originals. Returning to an editor restores edits and undo history during the current session. The truck, bus, ferry and pub share lettering choices when you first switch to an unsaved design.

Drag to rotate, scroll or pinch to zoom, and tap the dimensions to switch units. The half view is for inspection. Exports always include the full ornament. Select a part in the preview or change a swatch to edit its colour. PawPrints combines matching colours automatically. Other designs support explicit slot assignments.

Preview your text in 46 fonts or upload a static TTF, OTF or WOFF for the current session. The combined designer works locally in the browser. Favourites, recently opened designs, display preferences and printer choices are stored on this device when browser storage is available. PawPrints automatically remembers the pet name and design. For other designs, select Save settings on download to remember settings without names, initials or uploaded fonts.

The hosted studio can read compatible preferences from the original sites when opened on the same GitHub Pages origin in the same browser. Studio writes separate settings. Offline files and other browsers may have different storage.

## Exporting

- **Bambu project** keeps the design colours. Select your actual printer, nozzle and system process, then open the 3MF as a project. This can change the active profiles. Verify the material and spool mapping before printing.
- **Model only** leaves printer and process settings out of the 3MF. Choose manual colour matching or use your current numbered slots.
- **STL** combines all layers in a single uncoloured model. For individual colours, unzip the aligned files and import together as parts of one object.

Check the sliced preview, particularly narrow strokes, hanger connections and bed clearance. Print with the backing flat on the plate.

## Development

Use Node.js 22 and npm. Run `npm ci` and `npm test`. Run `npm run build` to regenerate `docs/index.html` for GitHub Pages. The build includes the bundled font and dependency licences.

The tests compare the original sample STL bytes, 3MF mesh data and palettes with recorded SHA-256 digests and palette values in `baseline.json`. The baselines come from Tree Hauler 4cb95b8, Ribbon Pine d48e7b6 and PawPrints fcb716c. The suite also exercises custom designs, font support, bed constraints, colour handling and model-only exports. Generated test files stay in the ignored artifacts folder.
