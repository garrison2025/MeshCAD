// Original capability-qualified English copy aligned with V2.2 section 6.2. No private metrics.
export const routeGuides={
  "/": [
    [
      "Supported input/output matrix",
      "Use the 3D model converter for supported local mesh and CAD formats. The FBX converter supports qualified static binary FBX to STL or OBJ; the GLB converter supports static GLB to STL or OBJ and compatible package exports. Choose the source and target; animations, skins and unsupported features are rejected. Use this 3D file converter to choose the actual supported source and output instead of assuming that every pair of formats is interchangeable."
    ],
    [
      "Batch queue and loss warnings",
      "Add compatible local files, review each model's dimensions and units, and inspect the loss warning before exporting. Keep source and output files separate."
    ],
    [
      "Format-specific tools",
      "Use STEP Viewer for CAD tessellation inspection, STL Repair for mesh diagnostics, and the image tools for reliefs and outlines. The homepage image to DXF operation traces local raster outlines separately from 3D conversion."
    ]
  ],
  "/3d-viewer/": [
    [
      "Format selection and companion files",
      "This 3D viewer opens supported static mesh and CAD geometry. Supply local BIN, MTL and texture files when the format requires them. Use the mesh file viewer as a 3D model opener and preview: choose a supported file, inspect dimensions and rotate the actual geometry. A point cloud is not a printable closed mesh."
    ],
    [
      "Scene tree and inspection",
      "Inspect the available source groups, isolate components and restore their visibility; grouping depends on the source format. Use orthographic views for orientation."
    ],
    [
      "Measurement accuracy",
      "Mesh dimensions and picked distances are based on tessellated coordinates. A CAD surface may differ between triangles; do not use them as exact analytic measurements."
    ]
  ],
  "/3mf-to-stl/": [
    [
      "Build items and object selection",
      "3MF build and component transforms are applied before STL export. Confirm the assembled bounds in millimeters."
    ],
    [
      "Merge or separate meshes",
      "STL exports triangle geometry rather than a 3MF assembly. Use supported component separation in the editor if individual parts are needed."
    ],
    [
      "Color and print-setting loss",
      "STL cannot store 3MF base materials, colors or slicer project settings. Preserve the original 3MF for printing profiles and material assignments."
    ]
  ],
  "/3mf-viewer/": [
    [
      "Object tree and build transforms",
      "Inspect supported 3MF build geometry and component placement. Compare the assembled dimensions rather than the untransformed object coordinates."
    ],
    [
      "Materials and colors",
      "Supported uniform face display colors can be viewed; texture and gradient extensions are outside the current support scope."
    ],
    [
      "Geometry and print settings",
      "A 3MF viewer is not a slicer: proprietary settings, supports and printer configuration may not be represented. Check them in your slicer."
    ]
  ],
  "/glb-to-obj/": [
    [
      "Scene transforms and mesh selection",
      "GLB node transforms determine world-space geometry. Conversion to OBJ flattens the supported scene into mesh coordinates."
    ],
    [
      "OBJ material and texture limits",
      "The current geometry-only OBJ output is not a complete GLB material package. Use an unedited supported GLB/glTF package conversion to preserve compatible scene assets. For GLB to OBJ with texture images and an MTL file, choose a material-aware converter instead; this tool exports geometry only."
    ],
    [
      "Animation loss",
      "Skinned or animated scenes are rejected. OBJ cannot represent the original animation tracks or skeletal rig."
    ]
  ],
  "/glb-to-stl/": [
    [
      "Scene transforms and geometry flattening",
      "Static GLB nodes are transformed into triangle coordinates; check the displayed dimensions after the glTF meters-to-millimeters conversion."
    ],
    [
      "Scale and STL encoding",
      "Choose the desired STL output unit and supported binary or ASCII encoding. STL itself does not reliably declare units."
    ],
    [
      "Material loss",
      "STL cannot preserve GLB textures, metallic roughness or node hierarchy. Review the mesh health before using the exported geometry for printing."
    ]
  ],
  "/glb-viewer/": [
    [
      "Scene hierarchy",
      "An online GLB viewer can inspect supported static nodes and their transforms. Use the source display for supported original materials and the engineering display for mesh diagnostics."
    ],
    [
      "Material and texture preview",
      "Supported local PNG/JPEG textures and UVs can appear in source mode. Switching to mesh engineering operations can discard source material associations."
    ],
    [
      "Supported extensions",
      "Only the supported static core format and qualified geometry compression are accepted. Skins, animation and other unsupported extensions are rejected instead of silently dropped."
    ]
  ],
  "/image-to-stl/": [
    [
      "Relief or outline geometry",
      "Convert a supported image to a deterministic height-field relief. SVG extrusion is available separately for supported filled vector outlines; neither method infers hidden sides of a photo. Convert a picture to STL using a grayscale relief or supported outline extrusion; a photo to STL task does not reconstruct hidden surfaces or the original solid."
    ],
    [
      "Physical dimensions and base thickness",
      "Set the model width, relief height and base thickness in millimeters. These settings define physical size independently of image pixel dimensions."
    ],
    [
      "Preview and mesh export",
      "Inspect the resulting surface and bounding box before downloading. Thin details depend on sampling resolution; use a slicer to verify the printed result. An auxiliary image to OBJ download writes the same closed relief in millimeter coordinates."
    ]
  ],
  "/jpg-to-stl/": [
    [
      "JPEG artifacts and contrast",
      "JPEG compression can introduce ringing and block artifacts around edges. Start with a high-contrast source image and review the resulting relief. The same JPEG to STL converter accepts supported JPG and JPEG image inputs. For a printable result, inspect the noise, threshold and physical size before exporting."
    ],
    [
      "Smoothing and threshold",
      "Use contrast adjustment in your source image before import and inspect the sampled height field. Do not treat every compression artifact as intentional surface detail."
    ],
    [
      "Physical dimensions and printable base",
      "Set the width and relief/base thickness in millimeters. Inspect the closed output and retain the original image for adjustments. The auxiliary JPG to OBJ operation exports the relief geometry, not the source photo texture."
    ]
  ],
  "/model-compressor/": [
    [
      "Simplification versus encoding",
      "Use the model compressor as an OBJ file shrinker or mesh simplification tool. Geometry reduction and supported Meshopt GLB encoding are different operations. If your goal is to compress an STL file, the STL simplifier reduces triangle count within supported settings. Compare actual output bytes and geometry; reduction is not always possible."
    ],
    [
      "Target ratio and deviation",
      "Choose an available reduction setting and inspect the reported face count, size and estimated deviation. A target ratio is not a guaranteed achieved ratio."
    ],
    [
      "Texture and material preservation",
      "Geometry-only compression does not guarantee original material or texture preservation. An encoded file may be larger and requires a compatible decoder; compare actual bytes. To compress GLB, use the compatible static GLB encoding or texture optimization when available; do not assume this preserves animated or skinned scenes."
    ]
  ],
  "/obj-to-glb/": [
    [
      "Companion resources",
      "Select the OBJ, its local MTL and supported PNG/JPEG textures together. Remote texture fetching is not supported."
    ],
    [
      "Normals and UVs",
      "Supported static UVs and diffuse material data can be retained in the unedited package export. Mesh edits may invalidate those associations."
    ],
    [
      "Embedded texture output",
      "GLB packages compatible geometry and images in one file. Review the source display before exporting and verify the generated scene in another viewer."
    ]
  ],
  "/obj-to-stl/": [
    [
      "Face triangulation and indices",
      "OBJ polygon faces must become triangles for STL. Supported OBJ indices and geometry are parsed locally; review the output if the original contains unusual faces. To convert an OBJ file to STL, import supported static geometry, choose units and inspect the triangulated mesh before downloading."
    ],
    [
      "Axis and unit settings",
      "OBJ does not reliably declare physical units. Select the source scale and verify millimeter dimensions before printing."
    ],
    [
      "Material and UV loss",
      "STL output contains surface triangles, not the OBJ material library, UVs or textures. Keep the original asset package."
    ]
  ],
  "/obj-viewer/": [
    [
      "Local companion files",
      "Open an OBJ with its local MTL and supported images if diffuse materials are needed. Geometry can be inspected without a material library. Open an OBJ file in the online OBJ viewer with any required local MTL and supported texture files; missing companion assets are reported rather than fetched."
    ],
    [
      "Object and group inspection",
      "Use source or engineering display and available group isolation. The engineering mesh is flattened for measurement and editing."
    ],
    [
      "Missing texture diagnostics",
      "Check that referenced filenames match the selected local companion files. Remote URLs and unsupported material channels are not fetched or reconstructed."
    ]
  ],
  "/openscad-playground/": [
    [
      "Code editor and compilation",
      "Edit supported OpenSCAD source locally and compile the model in a separate browser worker."
    ],
    [
      "Parameter controls and errors",
      "Recognized unique top-level numeric and boolean literals can be changed with bounded controls. Compiler diagnostics are shown."
    ],
    [
      "STL output and resource limits",
      "Use local companion includes, cancel compilation when necessary and download checked STL geometry within the stated file and time limits."
    ]
  ],
  "/openscad-viewer/": [
    [
      "SCAD files and local includes",
      "Compile a local SCAD file to inspect its geometry; SCAD source is not a precomputed triangle mesh."
    ],
    [
      "Preview and diagnostics",
      "The read-only source viewer uses compilation diagnostics and a generated model preview."
    ],
    [
      "Supported syntax and limits",
      "Local file and include-depth budgets apply; remote resources and unsupported external geometry imports are rejected."
    ]
  ],
  "/ply-viewer/": [
    [
      "Point cloud versus mesh",
      "The PLY viewer distinguishes point-only data from face meshes. A set of vertices alone is not a closed surface. Use the PLY file viewer to inspect supported mesh or point-only PLY inputs. Export is available only where the geometry has supported faces."
    ],
    [
      "Vertex colors and point size",
      "Supported RGB vertex colors are displayed for point data. Use the available point-size control to inspect dense clouds."
    ],
    [
      "Supported properties and limits",
      "ASCII and supported binary PLY data are parsed locally. Unsupported properties or excessive input are rejected; point-only volume is not reported."
    ]
  ],
  "/png-to-stl/": [
    [
      "Alpha channel and background",
      "Transparent PNG pixels are composited against white for height-field processing. Review the alpha boundary before selecting the desired relief. To convert a PNG to an STL file, review transparency and background handling, then set dimensions and the supported relief or outline settings."
    ],
    [
      "Height-field and outline handling",
      "Image sampling determines fine detail. For a precise vector silhouette with holes, the SVG extrusion tool is a separate option."
    ],
    [
      "Base and dimensions",
      "Set physical width, relief height and base thickness. Check the resulting closed mesh before exporting STL. Additional PNG to OBJ and PNG to 3MF downloads use the same geometry and explicit millimeter dimensions."
    ]
  ],
  "/step-to-stl/": [
    [
      "Assembly selection and units",
      "STEP/STP imports use OCCT tessellation with supported component placement. Review the millimeter bounds and available source groups. The same STEP to STL file converter handles supported STP files. To convert STP to STL, review the tessellation and source units before exporting."
    ],
    [
      "Tessellation tolerance",
      "Adjustable chord and angular tolerances affect triangle density and curved-surface approximation. A tighter setting can create more triangles and require more memory."
    ],
    [
      "STL encoding and error limits",
      "Choose supported binary or ASCII STL output and explicit units. The mesh approximates CAD surfaces; it does not preserve exact analytic geometry."
    ]
  ],
  "/step-viewer/": [
    [
      "STEP/STP import and units",
      "The STEP viewer reads supported CAD exchange geometry locally and reports tessellated millimeter bounds. Open a STEP or STP file online in the free STEP file viewer. The displayed CAD geometry is tessellated, and the measurements are not exact analytic CAD measurements."
    ],
    [
      "Assembly isolation and sections",
      "Inspect available component groups, isolate parts and adjust the viewing section. Sectioning is a display operation unless a separate export is requested."
    ],
    [
      "Exact versus tessellated measurements",
      "Measurements come from the triangulated representation, not an exact CAD surface evaluator. Use the original STEP in CAD software for critical tolerances."
    ]
  ],
  "/stl-converter/": [
    [
      "Conversion direction selector",
      "The STL converter supports available routes involving STL; choose an input and output direction rather than renaming extensions. Use the STL file converter to select a supported direction and input format. If the input cannot be converted to STL by an implemented adapter, the workbench must reject it."
    ],
    [
      "Supported formats",
      "Supported directions include mesh and CAD conversion through actual format adapters. A dedicated fixed-direction page provides format-specific limitations."
    ],
    [
      "File validation and loss summary",
      "Choose source units for STL and review mesh topology. Exporting to a richer format cannot reconstruct missing CAD history or texture data."
    ]
  ],
  "/stl-editor/": [
    [
      "Precise transforms and selection",
      "The STL editor changes geometry through numeric transforms and supported region operations. Inspect bounds after scaling, mirroring or placing on the bed. Use the online STL file editor to edit STL models with supported precise transforms, region operations and bounded solid cuts. The available operations depend on the actual input topology."
    ],
    [
      "Cutting and Boolean operations",
      "Use supported capped cuts or closed-solid Boolean operations. Invalid or open solid input is rejected where the operation requires a closed volume."
    ],
    [
      "History and export",
      "Undo or redo supported changes, compare the original and edited result, and download a separate output. Your local source is not overwritten."
    ]
  ],
  "/stl-repair/": [
    [
      "Boundary and non-manifold diagnostics",
      "Use the STL fixer to find duplicate or degenerate triangles, open edges, non-manifold edges and supported crossing/contact defects. This mesh repair tool can inspect and repair STL files online within the supported geometric limits. A free STL fixer cannot safely reconstruct every damaged or ambiguous mesh."
    ],
    [
      "Repair tolerances and preview",
      "Review eligible cleanup, orientation, hole filling and approximate voxel reconstruction. Reconstruction changes the surface and can lose thin features; select it explicitly."
    ],
    [
      "Residual defects and export",
      "Check the resulting closure, residual contacts and dimensions. A closed edge topology is not proof that every geometric defect is gone. Keep the original."
    ]
  ],
  "/stl-to-3mf/": [
    [
      "STL input units",
      "Select the physical unit before packaging STL triangles. 3MF can explicitly store millimeters, unlike ordinary STL. Convert STL to a 3MF file with explicit source units and supported geometry; original color and printer settings absent from the STL are not recreated."
    ],
    [
      "Object naming and build placement",
      "The output contains supported build geometry. Inspect placement and component count; STL cannot supply the original print-project organization."
    ],
    [
      "3MF package validation",
      "The generated 3MF includes the necessary local package structure. Reopen the output in a compatible slicer and check the dimensions."
    ]
  ],
  "/stl-to-obj/": [
    [
      "STL input units and axis",
      "Choose the source STL unit and inspect the coordinate orientation before OBJ export. OBJ does not reliably encode a physical unit. To convert an STL file to OBJ, review scale and the static triangle geometry. Texture coordinates that were never stored in the STL cannot be recovered."
    ],
    [
      "Normals and vertex indexing",
      "The converter writes indexed vertices and triangle faces; it does not write original per-vertex normals or texture coordinates."
    ],
    [
      "OBJ export and validation",
      "Reopen the exported OBJ and compare bounds and triangle geometry. It is not an original textured asset reconstruction."
    ]
  ],
  "/stl-to-step/": [
    [
      "Original mesh and coplanar merge",
      "Original Mesh exports planar triangle faces; supported optimized conversion merges coplanar regions without claiming recovered curved CAD features. To convert an STL file to STEP (also called STP), review the source topology and choose a supported faceted or coplanar-patch mode. The original CAD feature history cannot be recovered."
    ],
    [
      "Simplification and repair modes",
      "Lightweight and repair modes alter the input geometry under explicit settings. Review the estimated deviation and diagnostics before generating STEP."
    ],
    [
      "Solid validity and geometry deviation",
      "Eligible closed meshes can become faceted STEP solids, including spatially separated shells and strictly contained opposite-winding cavities inside verified containing shells, including eligible nonconvex shells and strictly nested material islands with alternating winding (subject to bounded separation and containment checks). Open or ambiguously nested/overlapping shells, inconsistent winding, unexpected triangle contacts and incomplete bounded inspections are rejected. Independent CAD tests cover selected fixtures, not every arbitrary input. For a FreeCAD STL to STEP workflow, inspect the exported solid in your own CAD application; this is an alternative browser-based faceted conversion, not FreeCAD itself or a tested guarantee of every FreeCAD version."
    ]
  ],
  "/stl-viewer/": [
    [
      "STL encoding and units",
      "Open supported binary or ASCII STL in the STL viewer. Choose the source unit because the format has no reliable unit field. Open an STL file online in the free STL reader to inspect actual triangle geometry, dimensions and mesh health. Choose the input unit before relying on measurements."
    ],
    [
      "Dimensions and topology",
      "Inspect bounding dimensions, triangles, surface area and supported edge diagnostics. Open meshes do not have a reliable enclosed volume."
    ],
    [
      "Inspection report and image export",
      "Save supported local inspection reports or viewport images. The STL to PNG rendering operation supports transparent, dark or white backgrounds and 1× or 2× viewport resolution within the pixel budget. A screenshot is not a lossless conversion of 3D geometry."
    ]
  ],
  "/svg-to-stl/": [
    [
      "Safe SVG paths and fill rules",
      "The parser accepts supported filled vector geometry and rejects scripts or remote resources. Check the preview for nested contours."
    ],
    [
      "Extrusion and base",
      "Set the width and extrusion height in millimeters. Vector contours become a triangle mesh, not editable parametric CAD."
    ],
    [
      "Outline and hole preview",
      "Inspect holes and resulting sidewalls before export. Unsupported or intersecting contours may be rejected instead of producing an invalid solid. The auxiliary SVG to 3MF export packages the same closed extrusion in millimeters."
    ]
  ],
  "/3mf-to-glb/": [
    [
      "Component transforms",
      "3MF build transforms are applied to supported mesh geometry before GLB export. Compare assembled bounds."
    ],
    [
      "Color support",
      "Supported 3MF display colors may be mapped in compatible output; full material and texture extensions are not guaranteed."
    ],
    [
      "Print metadata loss",
      "GLB is a scene format, not a 3MF slicer project. Printer settings and proprietary print metadata are not preserved."
    ]
  ],
  "/3mf-to-obj/": [
    [
      "Build units and transforms",
      "Apply supported 3MF component placement and unit conversion before flattening to OBJ."
    ],
    [
      "Mesh grouping and OBJ output",
      "The output is static geometry. Do not assume a complete reconstruction of the source build tree or material assignments."
    ],
    [
      "Unsupported printing metadata",
      "Slicer settings and printer-specific data are lost. Check geometry in the OBJ viewer and retain the original 3MF project."
    ]
  ],
  "/dae-viewer/": [
    [
      "Scene nodes and transforms",
      "The DAE viewer reads supported static Collada mesh scenes with declared units and local transforms."
    ],
    [
      "Local asset limitations",
      "The current Collada subset rejects external resources and images. A textured or animated scene may require another viewer."
    ],
    [
      "Supported Collada features",
      "Only supported static untextured meshes are rendered. Controllers, animation and unsupported hierarchy are rejected."
    ]
  ],
  "/dxf-viewer/": [
    [
      "Entities and layers",
      "The DXF file viewer handles supported ASCII LINE, CIRCLE, ARC and straight LWPOLYLINE entities. Unsupported objects are listed."
    ],
    [
      "Zoom and drawing units",
      "Pan, zoom and choose a projection; inspect the declared unit metadata. No unit conversion is inferred for an unknown unit."
    ],
    [
      "Unsupported objects",
      "Binary DXF, blocks, bulges and alternate object coordinate systems are outside the supported subset. DWG is not supported."
    ]
  ],
  "/gcode-viewer/": [
    [
      "Layer navigation",
      "The G-code viewer groups supported extrusion moves by Z transition and allows layer selection and path playback. If you need an NC code viewer for 3D printing, this viewer is limited to supported printer G-code motions; it is not a general CNC machining simulator."
    ],
    [
      "Travel versus extrusion",
      "Toggle travel moves and compare deposited paths against the build range. Playback follows segment order rather than actual machine time."
    ],
    [
      "Dialect and material-estimate warnings",
      "Supported linear moves and planar XY arcs (incremental I/J or signed R), unit and relative modes are interpreted. Helical arcs and unsupported plane/coordinate modes are rejected. This is not a full printer simulation."
    ]
  ],
  "/glb-to-3mf/": [
    [
      "Scene transform and scale",
      "Flatten supported static GLB mesh instances into millimeter geometry before packaging into 3MF."
    ],
    [
      "Supported color mapping",
      "Compatible display colors may be represented, but source PBR textures and animation are not reproduced as slicer materials."
    ],
    [
      "Print-ready geometry checks",
      "Inspect the exported mesh for open edges and valid volume. A successful container conversion does not establish printability."
    ]
  ],
  "/glb-to-gltf/": [
    [
      "GLB chunks and JSON",
      "The supported static GLB container is parsed and converted to a self-contained glTF JSON representation."
    ],
    [
      "Buffer and image handling",
      "Compatible buffers and images are embedded as data resources in the exported JSON. This does not promise separate BIN and texture archives."
    ],
    [
      "Extension limits",
      "Unsupported extensions, skins and animation are rejected. Independent search intent is not yet established, so this route stays out of the candidate sitemap."
    ]
  ],
  "/gltf-to-glb/": [
    [
      "JSON and buffer validation",
      "The converter checks supported glTF JSON and declared buffer lengths. Missing companion resources prevent a complete conversion."
    ],
    [
      "Local texture resolution",
      "Select the local BIN and supported PNG/JPEG images with the glTF source. External URLs, oversized images and unsafe paths are rejected."
    ],
    [
      "Binary packaging",
      "Compatible static geometry, materials and transforms are packaged into GLB without retessellation when the source package is preserved."
    ]
  ],
  "/gltf-to-obj/": [
    [
      "Companion file mapping",
      "Provide supported local buffers and textures alongside the glTF JSON. Missing resources are reported instead of downloaded."
    ],
    [
      "Scene transforms and UV limits",
      "Supported static nodes are transformed into geometry. The geometry-only OBJ export does not promise preservation of the original UV/material package."
    ],
    [
      "Static OBJ export",
      "Skins, animation and unsupported extensions are rejected. Compare the output bounds in an independent viewer."
    ]
  ],
  "/gltf-to-stl/": [
    [
      "Local resources and node transforms",
      "Supply local glTF resources; supported scene transforms are applied when generating the triangle mesh."
    ],
    [
      "Units and triangulation",
      "glTF scene coordinates are converted from meters to millimeters. Select STL output units and verify physical dimensions."
    ],
    [
      "Material loss",
      "STL drops materials, textures and scene metadata. Mesh topology must be checked independently for print preparation."
    ]
  ],
  "/lithophane-maker/": [
    [
      "Photo tone and thickness",
      "The lithophane generator maps image brightness to a physical thickness range. Review contrast and the selected minimum and maximum thickness. Use the free lithophane maker to turn an image into a 3D-printed lithophane model. The light preview estimates thickness effects rather than simulating a specific printer or light source."
    ],
    [
      "Flat or curved shapes",
      "Choose supported flat, arc, cylindrical or spherical geometry and inspect the surface and seams. The optical preview is an approximation. For a lithophane ornament or sphere, use the available spherical settings and check the opening and dimensions; hanging hardware and ornament fit are not certified."
    ],
    [
      "Accessories and backlight preview",
      "Supported generic frame and spacer pieces can be exported separately. Check their actual dimensions and fit; no universal lamp compatibility is claimed."
    ]
  ],
  "/obj-converter/": [
    [
      "Choose conversion direction",
      "The OBJ converter offers supported output formats. Select the actual target before exporting and inspect any format-specific loss warning."
    ],
    [
      "Local MTL and textures",
      "Supply local companion resources for supported source materials. Compatible static GLB export can preserve some diffuse textures without geometry edits."
    ],
    [
      "Output compatibility",
      "Geometry-only formats may lose source normals, UVs, materials or grouping. Verify the converted file in another application."
    ]
  ],
  "/obj-to-3mf/": [
    [
      "Triangulation and scale",
      "Supported OBJ faces are triangulated and scaled to the 3MF millimeter representation. Check the source unit."
    ],
    [
      "Supported colors and groups",
      "Geometry conversion may flatten OBJ groups; full material and texture recovery is not guaranteed."
    ],
    [
      "Build validation",
      "Inspect the generated build geometry and check closure and dimensions in your slicer. Packaging does not fix every mesh defect."
    ]
  ],
  "/ply-to-stl/": [
    [
      "Face properties and mesh detection",
      "PLY to STL requires supported face mesh data. A point-only PLY is not a surface mesh."
    ],
    [
      "Triangulation and units",
      "Supported face geometry becomes triangles and is scaled using the selected source unit."
    ],
    [
      "Point-only limitations",
      "The converter does not reconstruct a closed printable surface from scattered points. STL also discards PLY vertex colors."
    ]
  ],
  "/step-to-glb/": [
    [
      "Assembly hierarchy and tessellation",
      "OCCT converts supported STEP components into triangles. Inspect the source grouping before exporting."
    ],
    [
      "Scale and supported colors",
      "CAD geometry is read in millimeters and converted to GLB scene scale; material or color preservation depends on supported data."
    ],
    [
      "GLB scene export",
      "The output is a tessellated scene, not an exact CAD assembly. Reopen it to verify dimensions and geometry."
    ]
  ],
  "/step-to-obj/": [
    [
      "Tessellation tolerance",
      "STEP surface tessellation uses the selected tolerance, affecting the number of mesh triangles and approximation quality."
    ],
    [
      "Assembly transforms and groups",
      "Supported component transforms are applied before OBJ geometry export. Original assembly history is not reconstructed."
    ],
    [
      "OBJ and unit conventions",
      "OBJ does not reliably carry physical units. Check dimensions using the intended unit and preserve the original STEP."
    ]
  ],
  "/stl-to-glb/": [
    [
      "Input units and normals",
      "Select the STL unit and inspect triangle orientation. The exported scene uses the glTF coordinate and scale convention."
    ],
    [
      "GLB scene creation",
      "The converter packages supported static mesh geometry as GLB, with a standard display material where necessary."
    ],
    [
      "Absence of original textures",
      "STL cannot provide original UV maps or textured materials. The converter does not invent them."
    ]
  ],
  "/3dm-viewer/": [
    [
      "Supported 3DM objects",
      "The 3DM viewer opens supported Rhino static mesh objects and existing cached render meshes. Analytic objects without a render mesh may be rejected."
    ],
    [
      "Tessellation and units",
      "Inspect mesh-derived dimensions and available components. These are not exact NURBS surface measurements."
    ],
    [
      "Unsupported geometry warnings",
      "Block instances, unsupported curves and unmeshed analytic surfaces are not reconstructed. Keep the original 3DM for CAD editing."
    ]
  ],
  "/3mf-to-step/": [
    [
      "Build transforms and units",
      "Extract supported 3MF build geometry and apply component transforms in millimeters before STEP conversion."
    ],
    [
      "Mesh health and solid creation",
      "Closed eligible triangle components can become faceted B-rep. Inspect non-manifold and open edges before attempting a solid."
    ],
    [
      "Color and print metadata loss",
      "The result cannot restore CAD features from 3MF print geometry. Source print settings and material extensions are not preserved."
    ]
  ],
  "/dae-to-obj/": [
    [
      "Scene transforms and local assets",
      "Supported static untextured Collada geometry is transformed into world-space mesh coordinates; remote assets are rejected."
    ],
    [
      "Triangulation and UV limits",
      "The current output is geometry-only OBJ. Original texture packages are not recovered."
    ],
    [
      "Animation loss",
      "Animated scenes and controllers are outside the supported input subset rather than flattened silently."
    ]
  ],
  "/dxf-to-stl/": [
    [
      "DXF entities and closed profiles",
      "Use supported closed XY contours for extrusion. Open, branching, touching or intersecting paths are rejected."
    ],
    [
      "Extrusion thickness and units",
      "Choose a physical thickness in millimeters. Nested simple profiles can define holes through containment."
    ],
    [
      "Open-curve rejection",
      "A line without a closed boundary cannot become a closed volume through this tool. Inspect the contour and exported mesh."
    ]
  ],
  "/fbx-to-glb/": [
    [
      "FBX version and resources",
      "The converter supports qualified binary FBX 7.4 and 7.5 static geometry. ASCII and remote resources are not supported."
    ],
    [
      "Mesh and scene conversion",
      "Supported axis and unit metadata are applied before GLB export. Verify orientation and physical dimensions."
    ],
    [
      "Animation and material limits",
      "Skins, animation and texture-dependent input are outside the supported static geometry subset."
    ]
  ],
  "/fbx-to-obj/": [
    [
      "FBX scene transforms",
      "Convert supported binary .fbx to .obj with static geometry and applied transforms."
    ],
    [
      "Material and UV limits",
      "The exported OBJ is geometry-only; it does not include the original material or texture package."
    ],
    [
      "Skinning and animation loss",
      "Animated, skinned and other unsupported FBX input is rejected. Inspect the output geometry and unit convention."
    ]
  ],
  "/fbx-to-stl/": [
    [
      "FBX import limits",
      "Supported binary FBX 7.4/7.5 static geometry is parsed locally. ASCII, rigs and animated scenes are rejected."
    ],
    [
      "Axis and scale",
      "Declared axis and physical unit metadata are applied. Inspect the millimeter bounding box before STL output."
    ],
    [
      "Triangulation and color loss",
      "STL stores triangles, not FBX materials or scene hierarchy. Review topology before printing."
    ]
  ],
  "/fbx-viewer/": [
    [
      "Version support and resources",
      "The FBX viewer supports qualified binary 7.4 and 7.5 static meshes. ASCII and unsupported embedded or remote resources are rejected. To open FBX files in this online FBX viewer, choose a supported static binary file. This FBX reader does not accept every FBX version, rig, animation or texture."
    ],
    [
      "Scene nodes and mesh preview",
      "Supported transforms and units are applied to the inspection mesh. Use bounds and engineering controls to review the result."
    ],
    [
      "Animation limits",
      "Skeletal animation and skinned models are not supported. The preview is not a full FBX scene authoring tool."
    ]
  ],
  "/gcode-to-stl/": [
    [
      "Supported extrusion dialects",
      "The converter uses supported planar linear deposition moves within a bounded segment budget. Unsupported motion or coordinate modes are rejected. To convert G-code to STL, set the assumed bead width and layer height for supported linear deposition. The resulting shape is approximate and cannot recreate the source design."
    ],
    [
      "Bead geometry assumptions",
      "Select constant rectangular bead width and layer height; overlapping beads are combined using local solid union. Extrusion values do not reconstruct the original model."
    ],
    [
      "Reconstructed mesh checks",
      "Inspect the approximated dimensions and closure after STL generation. This is not a physical extrusion simulation or exact recovery of source CAD."
    ]
  ],
  "/glb-to-fbx/": [
    [
      "GLB node transforms",
      "Supported static node transforms are applied before exporting triangle geometry to FBX."
    ],
    [
      "Supported FBX export version",
      "Output is a qualified binary FBX 7.4 geometry subset with explicit physical units."
    ],
    [
      "Texture and animation compatibility",
      "Original PBR textures, skeletal animation and skinning are not reproduced. Verify the static result in your destination application. If you need GLB to FBX with textures, this geometry-only conversion is not suitable; retain the original GLB or use a verified material-aware exporter."
    ]
  ],
  "/igs-to-stl/": [
    [
      "IGES entities and units",
      "IGS and IGES are aliases for the same exchange format. Supported surface data is tessellated locally using OCCT."
    ],
    [
      "Surface tessellation",
      "Adjust the available CAD tolerance and inspect the resulting triangle density and dimensions."
    ],
    [
      "Open-shell diagnostics",
      "Disconnected surfaces may remain open. A surface mesh is not necessarily a closed volume; check before printing."
    ]
  ],
  "/igs-viewer/": [
    [
      "Supported IGES entities",
      "The IGS viewer inspects the supported tessellated IGES geometry subset; it is not a full analytic curve editor. Use the IGS file viewer to open supported IGS or IGES surfaces. A visible tessellated surface is not necessarily a closed solid."
    ],
    [
      "Model units and visibility",
      "Inspect bounds in millimeters and available component visibility. The preview may contain separate surfaces."
    ],
    [
      "Surface inspection",
      "Measurements are approximate mesh measurements. Preserve the original IGES file for exact CAD work."
    ]
  ],
  "/jpg-to-dxf/": [
    [
      "JPEG artifact reduction",
      "Choose a clean image and review compression artifacts. Threshold and small-island filtering help separate intended contours. JPEG to DXF conversion produces sampled vector contours, not exact CAD drawings. Use the output in software that supports the exported DXF entities; application-specific compatibility must be checked."
    ],
    [
      "Contour tracing and simplification",
      "The converter traces supported raster outlines into polyline geometry. It does not recover original parametric CAD curves."
    ],
    [
      "Drawing units and DXF entities",
      "Set physical drawing width in millimeters, then inspect the output contour in a DXF reader. If your goal is to convert JPG to DXF for AutoCAD, check the imported polyline contours, scale and units there; AutoCAD-specific compatibility has not been independently certified."
    ]
  ],
  "/obj-to-fbx/": [
    [
      "OBJ companions and UV limits",
      "Convert OBJ to FBX using supported static triangle geometry. Original material companions and texture packages are not retained in this output."
    ],
    [
      "FBX export settings",
      "The writer produces qualified binary FBX 7.4 geometry with declared millimeter scale."
    ],
    [
      "Supported material data",
      "This geometry-only output does not create skeletal rigs or recover missing animation. Verify dimensions in another FBX application."
    ]
  ],
  "/obj-to-step/": [
    [
      "Triangulation and unit selection",
      "Select the OBJ unit and inspect supported triangulated geometry before converting to a faceted STEP representation."
    ],
    [
      "Topology and repair",
      "Check closed edge topology and residual defects. Ineligible non-manifold input may be rejected rather than exported as a solid."
    ],
    [
      "STEP solid and geometry deviation",
      "The output is based on planar faces, not restored CAD features or exact original surfaces. Independently check the result."
    ]
  ],
  "/png-to-dxf/": [
    [
      "Alpha and background threshold",
      "Transparent PNG pixels are handled against the background before thresholding. Inspect the trace around the alpha boundary. Convert PNG to DXF by tracing the supported raster outline with scale controls. Transparent pixels and small islands can change the resulting paths."
    ],
    [
      "Contour cleanup and holes",
      "Use available noise filtering and contour controls to retain intended outlines and holes. Raster tracing is an approximation."
    ],
    [
      "Scale and editable DXF output",
      "Set the drawing width in millimeters. Output is supported planar DXF polyline geometry; verify it in a drawing reader."
    ]
  ],
  "/scad-to-stl/": [
    [
      "Local SCAD code and includes",
      "Compile supported local OpenSCAD source with bounded companion includes to generate STL geometry in the browser."
    ],
    [
      "Compilation controls",
      "Explicit compilation, cancellation and diagnostics are available. Unsupported external resource directives are rejected."
    ],
    [
      "STL export and errors",
      "Download real binary STL after local geometry checks; closed edge topology alone does not certify a model for manufacturing."
    ]
  ],
  "/step-to-dxf/": [
    [
      "Projection versus cross-section",
      "Choose feature-edge projection or an explicit planar section. Projection includes hidden feature edges and is not a full drawing-generation engine."
    ],
    [
      "Plane and units",
      "Choose an X, Y or Z plane normal and a millimeter section coordinate. Avoid coordinates coinciding with tessellated vertices."
    ],
    [
      "2D DXF geometry validation",
      "The output is supported planar polyline geometry generated from tessellated CAD, not exact analytic curves or a 3D solid."
    ]
  ],
  "/stl-to-fbx/": [
    [
      "STL units and normals",
      "Select the source STL unit and inspect orientation before converting triangle geometry."
    ],
    [
      "FBX export subset",
      "Output is qualified static binary FBX 7.4 geometry with declared millimeter units."
    ],
    [
      "Missing source materials and animation",
      "STL stores no original skeletal animation, texture coordinates or material package. The converter does not reconstruct those assets."
    ]
  ],
  "/svg-to-dxf/": [
    [
      "SVG transforms and viewBox",
      "Supported SVG vector paths and basic shapes are interpreted locally with physical scale. Scripts and remote resources are rejected."
    ],
    [
      "Curve approximation and closed paths",
      "Curves are sampled into segments; they are not retained as exact Bézier curves. Check nested paths and closure."
    ],
    [
      "DXF units and verification",
      "Set drawing width in millimeters and inspect the generated polylines in a DXF reader before manufacturing."
    ]
  ]
};
