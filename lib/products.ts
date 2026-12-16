export const products = [
  ["zebra-blinds","Zebra","c-zebra","Alternating sheer and solid bands for adjustable light."],
  ["roller-blinds","Roller","c-roller","A single clean panel that disappears when raised."],
  ["wooden-blinds","Wooden","c-wooden","Tilting slats with the warmth of timber."],
  ["roman-blinds","Roman","c-roman","Soft fabric that gathers into even folds."],
  ["vertical-blinds","Vertical","v-vertical","Suited to wide windows and sliding doors."],
  ["honeycomb-blinds","Honeycomb","v-honeycomb","Cellular fabric that traps a layer of air."],
  ["triple-shade-blinds","Triple shade","v-triple","Layered vanes that soften daylight."],
  ["motorised-blinds","Motorised","v-motor","Raise and lower without cords."],
].map(([slug,name,image,text]) => ({ slug, name, image, text }));
