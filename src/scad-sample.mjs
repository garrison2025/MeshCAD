export const sample="width = 20; // [10:2:40]\nheight = 10; // [5:1:20]\nhole = true;\n\ndifference() {\n  cube([width, 10, height]);\n  if (hole) translate([2,2,-1]) cube([3,3,height+2]);\n}\n";
