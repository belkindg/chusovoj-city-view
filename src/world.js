import { applySurvey, surveyTrees } from './five_districts.js';
import { eastRims } from './ne_seams.js';
import { prepareEast, eastGrades, eastVegetation, blocksPole, buildEast, tintEast } from './ne_scene.js';
import { cityRenderer } from './software_view.js';
import { cityGertsenPrepare } from './city_gertsen.js';
import { cityRozaKeepTree } from './city_roza.js';
import { cityRozaPrepare } from './city_roza.js';
import { cityChangeGrade } from './city_change.js';
import { cityChangePrepare } from './city_change.js';
import { cityKalininaPrepare } from './city_kalinina.js';
import { cityOrchardPrepare } from './city_orchard.js';
import { cityKirovaKeepTree } from './city_kirova.js';
import { cityKirovaPrepare } from './city_kirova.js';
import { cityFrontagePrepare } from './city_frontage.js';
import { cityBackwaterPrepare } from './city_backwater.js';
import { citySouthendPrepare } from './city_southend.js';
import { cityAllotmentsPrepare } from './city_allotments.js';
import { prepareAllotments } from './city_allotments_sites.js';
import { cityRenewGrade } from './city_renew.js';
import { cityRenewPrepare } from './city_renew.js';
import { citySideyardsKeepTree } from './city_sideyards.js';
import { citySideyardsPrepare } from './city_sideyards.js';
import { cityMetrostroyKeepTree } from './city_metrostroy.js';
import { cityMetrostroyPrepare } from './city_metrostroy.js';
import { cityTimberyardPrepare } from './city_timberyard.js';
import { cityOutskirtsPrepare } from './city_outskirts.js';
import { cityBalashovaPrepare } from './city_balashova.js';
import { cityShoreGrade } from './city_shore.js';
import { cityShorePrepare } from './city_shore.js';
import { cityOaksKeepTree } from './city_oaks.js';
import { cityOaksGrade } from './city_oaks.js';
import { cityOaksPrepare } from './city_oaks.js';
import { cityPairsPrepare } from './city_pairs.js';
import { buildWest, westWaterCrossing } from './west_scene.js';
import { seedWest } from './west_forest.js';
import { startSurvey, joinTerrain, westernGround } from './west_terrain.js';
import { readTrees,lowCrowns } from './forest_cells.js';
import shortCanopy from './woodland_regrowth.json';
import localGround from './local_ground.json';
import canopyGrid from './woodland_index.json';
import westBorder from './west_border.json';
import newPlots from './west_planting.json';
import { cityCornerPrepare } from './city_corner.js';
import { cityGrassKeepTree } from './city_grass.js';
import { cityGrassPrepare } from './city_grass.js';
import { cityRebuildKeepTree } from './city_rebuild.js';
import { cityRebuildPrepare } from './city_rebuild.js';
import { cityUralKeepTree } from './city_ural.js';
import { cityUralGrade } from './city_ural.js';
import { cityUralPrepare } from './city_ural.js';
import { citySunPrepare } from './city_sun.js';
import { cityWestwoodPrepare } from './city_westwood.js';
import { cityWoodenKeepTree } from './city_wooden.js';
import { cityWoodenPrepare } from './city_wooden.js';
import { cityFriezeKeepTree } from './city_frieze.js';
import { cityFriezePrepare } from './city_frieze.js';
import { cityRiversidePrepare } from './city_riverside.js';
import { cityPipelineKeepTree } from './city_pipeline.js';
import { cityPipelinePrepare } from './city_pipeline.js';
import { cityValeriaPrepare } from './city_valeria.js';
import { cityErmakaGrade } from './city_ermaka.js';
import { cityErmakaPrepare } from './city_ermaka.js';
import { cityBeregPrepare } from './city_bereg.js';
import { cityLostKeepTree } from './city_lost.js';
import { cityLostPrepare } from './city_lost.js';
import { cityMusaPrepare } from './city_musa.js';
import { cityCarvingKeepTree } from './city_carving.js';
import { cityCarvingPrepare } from './city_carving.js';
import { cityCottagesKeepTree } from './city_cottages.js';
import { cityCottagesPrepare } from './city_cottages.js';
import { cityLyamwoodKeepTree } from './city_lyamwood.js';
import { cityLyamwoodPrepare } from './city_lyamwood.js';
import { cityLyamhomesKeepTree } from './city_lyamhomes.js';
import { cityLyamhomesPrepare } from './city_lyamhomes.js';
import { cityKamdomPrepare } from './city_kamdom.js';
import { cityShibanKeepTree } from './city_shiban.js';
import { cityShibanPrepare } from './city_shiban.js';
import { cityCampPrepare } from './city_camp.js';
import { cityTwinsPrepare } from './city_twins.js';
import { cityTradingPrepare } from './city_trading.js';
import { cityMillPrepare } from './city_mill.js';
import { cityKamaGround } from './city_kama.js';
import { cityKamaKeepTree } from './city_kama.js';
import { cityKamaPrepare } from './city_kama.js';
import { cityFarmsGrade } from './city_farms.js';
import { cityFarmsPrepare } from './city_farms.js';
import { citySouthKeepTree } from './city_south.js';
import { citySouthPrepare } from './city_south.js';
import { cityIndigoPrepare } from './city_indigo.js';
import { cityKirshopsPrepare } from './city_kirshops.js';
import { cityStationsGrade } from './city_stations.js';
import { cityStationsPrepare } from './city_stations.js';
import { cityBoxesKeepTree } from './city_boxes.js';
import { cityBoxesGrade } from './city_boxes.js';
import { cityBoxesPrepare } from './city_boxes.js';
import { cityClinicGround } from './city_clinic.js';
import { cityClinicPrepare } from './city_clinic.js';
import { cityCultureKeepTree } from './city_culture.js';
import { cityCultureGrade } from './city_culture.js';
import { cityCulturePrepare } from './city_culture.js';
import { cityFlatsPrepare } from './city_flats.js';
import { cityTemplesPrepare } from './city_temples.js';
import { oldServiceGrade } from './old_service.js';
import { prepareValley, valleyMasks, valleyMesh, valleySpan } from './arkhipovka.js';
import { landSections } from './land_sections.js';
import valleyTerrain from './arkhipovka_terrain.json';
import stationTerrain from './stantsionnaya_terrain.json';
import graveTerrain from './cemeteries_terrain.json';
import clearingTerrain from './west_insets.json';
import {cemeteries, prepareCemeteries} from './cemeteries.js';
import { oldDistrict, oldOpenPlan } from './old_district.js';
import { prepareOldStreets, prepareCityStreets, gardenColours } from './old_yards.js';
import { fitBanks, oldBankAt } from './old_banks.js';
import { oldAprons, onOldApron } from './old_aprons.js';
import { oldInnerGrade, keepOldInnerTree } from './old_inner_sport.js';
import { oldInnerTrees } from './old_inner.js';
import { oldSlopeGround, oldSlopeWalkMasks } from './old_slope.js';
import { foxWorksTrees } from './fox_works.js';
import { prepareOldRail, oldRailGrade, oldRailWalkMasks } from './old_rail.js';
import { foxBankTrees } from './fox_bank.js';
import { foxStreetTrees, foxStreetClearings } from './fox_street.js';
import { foxMarketRing, keepFoxShopTree, fitFoxShopFence } from './fox_shops.js';
import { foxBaseSite } from './fox_base.js';
import { kdcSquare, kdcTrees, kdcReplacements, keepKdcFence, kdcGrade } from './kdc.js';
import { hospitalGround, hospitalMasks, hospitalPaving } from './hospital.js';
import { foxGround } from './fox_ground.js';
import { foxTraktGrade, foxTraktAccess } from './fox_trakt.js';
import { oldRowSections, oldRowMasks } from './old_rows_ground.js';
import { keepOldRowTree } from './old_rows.js';
import { squareSection, passengerIds, levelAccess, stationMasks, keepStreetLight } from './station_plan.js';
import { stationSquare, stationTrees } from './station_square.js';
import { makeSteelworks } from './plant_process.js';
import { castYards, meltWalls } from './plant_melt_plan.js';
import lyamino from './lyamino.json';
import lyaminoSouth from './lyamino_south.json';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cityArchitecture } from './architecture.js';
import { kosm10District } from './kosm10/map.js';
import { boundary as kosm10Yard, yardGrade, shops as kosm10Shops, stepsAt, entryWalls } from './kosm10/plot.js';
import { placeReviewedHouses, reviewedBuildingIds, reviewedHouses, fitHouse } from './reviewed_houses.js';
import { eastPlantings, eastYards } from './east_yards.js';
import { eastSites, siteKeys, mosqueFence } from './east_sites.js';
import { eastLandmarks } from './east_landmarks.js';
import { pavingMeshes, streetLamps } from './street-features.js';
import { createWorkshops } from './plant_inside.js';
import { plantMesh } from './plant.js';
import { isMillFootbridge, hasMillWall } from './plant_trudovaya.js';
import { frontProfiles, frontTrees } from './plant_square.js';
import { selectPlantHalls } from './plant_halls.js';
import { drawGradedRail, plantPaving, preparePlantCrossings, splitPlantRails } from './plant_site.js';
import { plantSmoke } from './plant_smoke.js';
import { blastFurnaceLayout } from './plant_bf.js';
import { replacedWorks, worksClearings, worksFence, worksMesh } from './works.js';
import { rebuildBridges } from './bridges.js';
import { cityCrossingRoads, renderTransport } from './transport.js';
import { cutTurntable, stationBuildingIds, stationBuildings } from './chusovskaya.js';
import { peninsulaBuildingIds, peninsulaMesh, peninsulaTrees, raisePeninsulaCrest, tintPeninsula } from './peninsula.js';
import { mobileMesh, clearMastFeet } from './mobile.js';
import { fitSlagSpur, crossingIndex, crossingPavingMasks, earthworkBuildingIds, earthworksMesh, outsideCrossingMasks } from './earthworks.js';
import { lyaminoMesh } from './lyamino.js';
import { lyaminoSouthMesh, southBuildingReplacements } from './lyamino_south.js';
import { keepWaterWorksFence, keepWaterWorksWater, waterWorksBuildingIds, waterWorksClearings,
  waterWorksMesh, waterWorksTerrainColors, waterWorksTerrainSections, waterWorksWater } from './water_works.js';
import { breadBuildingIds, breadClearings, breadFactoryMesh, keepBreadFence } from './bread_factory.js';
import { civicClearings, civicMesh, civicReplacements, civicTrees } from './civic.js';
import { municipalBridges, municipalBuildingIds, municipalClearings, municipalFenceReplacements, municipalMapFenceParts, municipalMesh, municipalPond, municipalTerrainPatches, municipalTrees, municipalSites } from './municipal.js';
import { ogonekBuildingIds, ogonekClearings, ogonekMesh, ogonekPaving, ogonekRoads, ogonekTerrainColors,
  ogonekTerrainSections } from './ogonek.js';
import { museumBuildingIds, museumClearings, museumMesh, museumTerrainSections } from './museum.js';
import { yunostiBuildingIds, yunostiClearings, yunostiMesh } from './newtown_yunosti.js';
import { skalnyEducationGrades } from './skalny_education.js';
import { campusGround } from './education_ground.js';
import { schoolTerraces } from './education.js';
import { collegeGrades, collegeTrees } from './newtown_yunosti_college.js';
import { yunostiEastTrees, yunostiEastClearings, yunostiGarageLane } from './newtown_yunosti_east.js';
import { yunostiLights } from './newtown_yunosti_lights.js';
import { cornerId,cornerWall } from './newtown_yunosti_corner.js';
import { yunostiGrades, keepRouteTree, onApproach, approachPlants } from './newtown_yunosti_grade.js';
import approach from './newtown_yunosti_approach.json';
import { yunostiApproach } from './newtown_yunosti_road.js';
import { yunostiEkoil, yunostiEkoilGrade, yunostiEkoilMasks, keepYunostiEkoilTree } from './newtown_yunosti_ekoil.js';
import { yunostiTurn, yunostiTurnTrees, keepYunostiTurnTree } from './newtown_yunosti_turn.js';
import { neighbourhood } from './newtown_blocks.js';
import { newtownAt } from './newtown_area.js';
import { keepStopTree, stopGrades } from './newtown_stops.js';
import { keepParkingTree } from './newtown_parking.js';
import { southYardTrees, keepSouthYardTree } from './newtown_southyards.js';
import { busClearance } from './bus_sites.js';
import avenue from './mechanical.json';
import { antMasks } from './west_ant.js';
import frenchPlan from './french_plan.json';
import townWalk from './old_approaches.json';
import { streetInset, mechanicalCrossings, crossingEnds, terraceGrades } from './mechanical_ground.js';
import { oldPlanting, oldGardenAccess } from './old_courtyards.js';
import { newtownFoliage } from './newtown_foliage.js';
import { lawnFinish } from './newtown_lawns.js';
import { forestSoil,groundGrowth } from './forest_detail.js';
import { newtownStreetTree, newtownStreetLayout } from './newtown_streets.js';
import { squareGrades } from './newtown_square.js';
import { prepareLowrise, keepLowriseTree } from './newtown_lowrise.js';
import { northKeepTree, northTrees, northYardGrade, kosmoGrades } from './newtown_northyards.js';
import { neighbourhoodGround, plotColours } from './newtown_ground.js';
import { houseGround, fillApproaches } from './house_ground.js';
import { fitDriveways } from './yard_lanes.js';
import { houseYards, keepYardTree } from './house_yards.js';
import { zavodskayaGrade, zavodskayaMasks, zavodskayaYards, keepZavodskayaTree } from './zavodskaya.js';
import { keepGarageTree, vergeTrees } from './kosm_garages.js';
import { skalnyMineBuildingIds, skalnyMineClearings, skalnyMineLabelOverrides, skalnyMineMesh, skalnyMinePavingMasks, skalnyMineSmoke,
  skalnyMineTerrainSections, skalnyMineTrees, tintSkalnyMine } from './skalny_mine.js';
import { skalnyClearsTree, skalnyReplacements, skalnyTownMesh, skalnyTrees } from './skalny_town.js';
import earthworksLayout from './earthworks.json';
import quarryRoutes from './quarry_routes.json';
import plantSiteLayout from './plant_site.json';
import { plantPower, powerYardBoundaries } from './plant_power.js';
import { distributionPads, transmission, transmissionVerge } from './power_lines.js';
import { mountainTiles, prepareTakman, mountainSeason } from './takman_site.js';
import { createTakman } from './takman.js';
import { mostovayaCut, shoreCrossing, onBlueRoof, riverHouse, riversideBrick } from './mostovaya.js';
import { southAxis, southCut } from './yuzhnaya_ground.js';
import { southStreet, southTrees, southLights, gateHeight } from './yuzhnaya.js';
import { southPaving, southWalkMasks } from './yuzhnaya_paving.js';
import { greenhouseBuildingIds, greenhouseClearings, greenhouseTerrain, greenhouseWalkable, greenhousesMesh,
  keepGreenhousePaving, tintGreenhouses } from './greenhouses.js';

const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;
const fogColor = 0xc7d6cd;
import {makePlot19} from './garden19/index.js';
import {laneMasks} from './garden19/district.js';
import {gradePlot,channelTerrain,clearGarden,local as gardenLocal,origin as gardenOrigin,base as gardenBase} from './garden19/plan.js';
const gardenSun = new THREE.Vector3(-.77,.866,-.351).normalize();
const sunlight = new THREE.Vector3(0.69, 0.70, -0.20).normalize();

function decode(encoded) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
  const raw = atob(encoded), bytes = new Uint8Array(raw.length);
  for (let i=0; i<raw.length; i++) bytes[i]=raw.charCodeAt(i);
  return bytes;
}

function pairs(flat) {
  const points = [];
  for (let i = 0; i < flat.length; i += 2) points.push([flat[i], flat[i + 1]]);
  return points;
}

function seed(value) {
  let state = value >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Triangle interpolation on a height grid, along the same diagonal as the rendered triangles.
function gridHeight(heights, width, depth, ox, oz, step, scale, x, z) {
  const sx = clamp((x - ox) / step, 0, width - 1.000001);
  const sz = clamp((z - oz) / step, 0, depth - 1.000001);
  const i = Math.floor(sx);
  const j = Math.floor(sz);
  const t = sx - i;
  const u = sz - j;
  const a = j * width + i;
  if (t + u <= 1) {
    return (heights[a] * (1 - t - u) + heights[a + 1] * t + heights[a + width] * u) * scale;
  }
  return (heights[a + width + 1] * (t + u - 1) + heights[a + 1] * (1 - u) + heights[a + width] * (1 - t)) * scale;
}

export function groundData(terrain,city) {
  const heights = new Int16Array(decode(terrain.height).buffer);
  raisePeninsulaCrest(terrain, heights);
  const [width, depth] = terrain.size;
  const [ox, oz] = terrain.min;
  const step = terrain.step;
  // В северной горловине ЧМЗ край отвала попал на полотно двух путей.
  // На исходной сетке 18 м опускаем помеху до уклона между отметками
  // западного тупика и восточного подхода. И рельсы, и земля читают эту сетку.
  for (let j = Math.max(0, Math.ceil((-992 - oz) / step)); j < depth && oz + j * step < -950; j++) {
    for (let i = Math.max(0, Math.ceil((-600 - ox) / step)); i < width && ox + i * step < -326; i++) {
      const x = ox + i * step, k = j * width + i;
      const grade = 6 + Math.max(0, x + 490) * .006;
      heights[k] = Math.min(heights[k], Math.round(grade * 10));
    }
  }
  gradePlot(heights,width,depth,ox,oz,step);
  // fine insets (prepare.py / terrain_patches.py): quarry benches etc., heights in centimetres
  const offset = terrain.patchCellOffset;
  const patches = (terrain.patches ?? []).map(p => ({
    ...p, cells: offset ? p.cells.map((cell, i) => cell + offset[i % 2]) : p.cells,
    heights: new Int16Array(decode(p.height).buffer),
  }));
  for (const patch of municipalTerrainPatches) {
    patches.push({ ...patch, heights: new Int16Array(decode(patch.height).buffer) });
  }
  patches.push(...greenhouseTerrain(terrain, heights));
  patches.push(channelTerrain(terrain,heights,gridHeight));
  if(city)patches.push(...neighbourhoodGround(city,heights,patches,gridHeight));
  if(city)patches.push(...houseGround(city,heights,patches,gridHeight));
  if(city)fillApproaches(patches);
  if(city)mostovayaCut(city,patches,decode);
  if(city)southCut(city,heights,patches,gridHeight);
  if(city)foxGround(city,heights,patches,gridHeight);
  if(city)hospitalGround(city,heights,patches,gridHeight);
  if(city)oldSlopeGround(patches);
  if(city)cityKamaGround(city,heights,patches,gridHeight);
  if(city)cityClinicGround(city,heights,patches,gridHeight);
  patches.push(...mountainTiles(decode));
  if(city)landSections(terrain,patches,[...valleyTerrain,...stationTerrain,...graveTerrain,...clearingTerrain],decode);
  const patchAt = new Uint16Array((width - 1) * (depth - 1));
  for (const [i, patch] of patches.entries()) {
    const [left, top, right, bottom] = patch.cells;
    for (let z = top; z < bottom; z++) {
      for (let x = left; x < right; x++) {
        const k = z * (width - 1) + x;
        if (!patchAt[k]) patchAt[k] = i + 1;
      }
    }
  }
  return {
    heights,
    patches,
    onTerrace(x,z) {
      const i=Math.floor((x-ox)/step),j=Math.floor((z-oz)/step);
      const p=patches[patchAt[j*(width-1)+i]-1];
      return !!(p?.sub||p?.graded);
    },
    heightAt(x, z) {
      const i = Math.floor((x - ox) / step), j = Math.floor((z - oz) / step);
      if (i >= 0 && j >= 0 && i < width - 1 && j < depth - 1) {
        const p = patches[patchAt[j * (width - 1) + i] - 1];
        if (p) return gridHeight(p.heights, p.size[0], p.size[1], p.min[0], p.min[1], p.step, 0.01, x, z);
      }
      return gridHeight(heights, width, depth, ox, oz, step, 0.1, x, z);
    },
  };
}

const extent = points => [Math.min(...points.map(p => p[0])), Math.min(...points.map(p => p[1])),
  Math.max(...points.map(p => p[0])), Math.max(...points.map(p => p[1]))];

function pavementTiles(tiles) {
  return (tiles ?? []).filter(tile => tile[2]).map(tile => {
    const flat = new Float32Array(decode(tile[2]).buffer);
    const tileBounds = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < flat.length; i += 2) {
      const x = flat[i], z = flat[i + 1];
      tileBounds[0] = Math.min(tileBounds[0], x);
      tileBounds[1] = Math.min(tileBounds[1], z);
      tileBounds[2] = Math.max(tileBounds[2], x);
      tileBounds[3] = Math.max(tileBounds[3], z);
    }
    return { tile, kind: tile[0], lift: tile[1], flat, bounds: tileBounds };
  });
}

function findPavement(tiles) {
  const index = crossingIndex(90);
  for (const record of tiles) if (!['curb', 'paint'].includes(record.kind)) index.add(record, record.bounds);
  return (x, z, pedestrian) => {
    let result;
    for (const record of index.at(x, z)) {
      const { bounds: [left, top, right, bottom], flat, kind, lift } = record;
      if (x < left || x > right || z < top || z > bottom || (result && result.lift > lift)) continue;
      if (['walk', 'trail', 'pavers'].includes(kind) !== pedestrian) continue;
      for (let i = 0; i < flat.length; i += 6) {
        if (x < Math.min(flat[i], flat[i + 2], flat[i + 4]) || x > Math.max(flat[i], flat[i + 2], flat[i + 4])
          || z < Math.min(flat[i + 1], flat[i + 3], flat[i + 5]) || z > Math.max(flat[i + 1], flat[i + 3], flat[i + 5])) continue;
        const triangle = [[flat[i], flat[i + 1]], [flat[i + 2], flat[i + 3]], [flat[i + 4], flat[i + 5]]];
        if (inside(x, z, triangle)) {
          result = record;
          break;
        }
      }
    }
    return result;
  };
}

function crossingPaving(records, masks) {
  const result = [];
  const walks=crossingPavingMasks([],[...southWalkMasks(),...oldRailWalkMasks,...oldSlopeWalkMasks,...townWalk.masks]);
  const oldTiles=crossingPavingMasks([],townWalk.masks);
  for (const { tile, flat, bounds } of records) {
    const edge=tile[0]==='pavers'?oldTiles:walks;
    const replaceWalk=(tile[0]==='walk'||tile[0]==='curb'||tile[0]==='pavers')&&edge.in(bounds).size;
    if (!replaceWalk&&!masks.in(bounds).size) {
      result.push(tile);
      continue;
    }
    const rest = [];
    let changed = false;
    for (let i = 0; i < flat.length; i += 6) {
      const triangle = [[flat[i], flat[i + 1]], [flat[i + 2], flat[i + 3]], [flat[i + 4], flat[i + 5]]];
      const near = masks.in(extent(triangle));
      if(replaceWalk)for(const ring of edge.in(extent(triangle)))near.add(ring);
      if (!near.size) {
        rest.push(...triangle.flat());
        continue;
      }
      const pieces = outsideCrossingMasks(triangle, near);
      if (pieces.length !== 1 || pieces[0] !== triangle) changed = true;
      for (const ring of pieces) for (let j = 2; j < ring.length; j++) rest.push(...ring[0], ...ring[j - 1], ...ring[j]);
    }
    if (!changed) result.push(tile);
    else if (rest.length) {
      const bytes = new Uint8Array(new Float32Array(rest).buffer);
      let text = '';
      for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
      result.push([tile[0], tile[1], btoa(text)]);
    }
  }
  return result;
}

function crossingTerrain(terrain, ground, sections) {
  const index = crossingIndex(), cells = new Map();
  const [nx, nz] = terrain.size, [x0, z0] = terrain.min, step = terrain.step;
  for (const section of sections) index.add(section, section.bounds);
  const reshape = (x, z, y) => {
    let match;
    for (const section of index.at(x, z)) {
      const result = section.gradeGround(x, z, y);
      if (!result?.weight) continue;
      if (!match || result.distance + (1 - result.weight) < match.distance + (1 - match.weight)) match = result;
    }
    return match?.y ?? y;
  };
  const key = (i, j) => j * (nx - 1) + i;
  const occupied = new Set();
  const patches = ground.patches.map(p => {
    p = streetInset(p, gridHeight, decode);
    const [i0, j0, i1, j1] = p.cells, [width, depth] = p.size;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) occupied.add(key(i, j));
    if (!index.in([x0 + i0 * step, z0 + j0 * step, x0 + i1 * step, z0 + j1 * step]).size) return p;
    let changed = false;
    const heights = Float32Array.from(p.heights, (value, k) => {
      const x = p.min[0] + k % width * p.step, z = p.min[1] + Math.floor(k / width) * p.step;
      const shaped = reshape(x, z, value * 0.01) * 100;
      if (Math.abs(shaped - value) > 0.001) changed = true;
      return shaped;
    });
    if (!changed) return p;
    const patch = { ...p, heights };
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (!cells.has(key(i, j))) cells.set(key(i, j), patch);
    return patch;
  });
  const { colors } = ground;
  for (const { bounds: [left, top, right, bottom], spacing: targetStep = 3 } of sections) {
    for (let j = Math.max(0, Math.floor((top - z0) / step)); j <= Math.min(nz - 2, Math.floor((bottom - z0) / step)); j++) {
      for (let i = Math.max(0, Math.floor((left - x0) / step)); i <= Math.min(nx - 2, Math.floor((right - x0) / step)); i++) {
        if (occupied.has(key(i, j))) continue;
        occupied.add(key(i, j));
        const resolution = Math.ceil(step / targetStep), spacing = step / resolution, width = resolution + 1;
        const origin = [x0 + i * step, z0 + j * step], heights = new Float32Array(width ** 2);
        const color = new Uint8Array(heights.length * 3);
        let changed = false;
        for (let dz = 0; dz < width; dz++) for (let dx = 0; dx < width; dx++) {
          const x = origin[0] + dx * spacing, z = origin[1] + dz * spacing;
          const y = ground.heightAt(x, z), shaped = reshape(x, z, y), k = dz * width + dx;
          changed ||= Math.abs(y - shaped) > 0.00001;
          heights[k] = shaped * 100;
          for (let channel = 0; channel < 3; channel++) {
            const a = (j * nx + i) * 3 + channel;
            color[k * 3 + channel] = mix(mix(colors[a], colors[a + 3], dx / resolution),
              mix(colors[a + nx * 3], colors[a + (nx + 1) * 3], dx / resolution), dz / resolution);
          }
        }
        if (!changed) continue;
        const patch = { id: `crossings-${i}-${j}`, cells: [i, j, i + 1, j + 1], min: origin,
          size: [width, width], step: spacing, heights, colors: color };
        patches.push(patch);
        cells.set(key(i, j), patch);
      }
    }
  }
  // Apply the courtyard cuts to the finished street surface. Geometry,
  // collision, parked vehicles and the desktop export share this same grid.
  for(let n=patches.length-1;n>=0;n--){
    const original=patches[n],pieces=fitBanks(original,gridHeight,decode);
    if(!pieces)continue;
    for(const item of pieces){
      const [a,b,c,d]=item.cells;
      for(let j=b;j<d;j++)for(let i=a;i<c;i++){
        const id=key(i,j);
        if(!cells.has(id)||cells.get(id)===original)cells.set(id,item);
      }
    }
    patches.splice(n,1,...pieces);
  }
  return { ...ground, patches, heightAt(x, z) {
    const i = Math.floor((x - x0) / step), j = Math.floor((z - z0) / step);
    const p = i >= 0 && j >= 0 && i < nx - 1 && j < nz - 1 ? cells.get(key(i, j)) : null;
    return p ? gridHeight(p.heights, p.size[0], p.size[1], ...p.min, p.step, 0.01, x, z) : ground.heightAt(x, z);
  } };
}

// The DEM tilts the entire plot across Lenina 2A. Preserve the photographed
// low threshold, blending the level apron back into the adjoining paths.
function leninaEntrance(ground) {
  const {outline} = reviewedHouses.find(h=>h.id==='230604678').wings[0];
  const [left,top,right,bottom]=extent(outline);
  const floor=ground.heightAt((left+right)/2,(top+bottom)/2);
  return {
    bounds:[left-9,top-9,right+9,bottom+9],
    gradeGround(x,z,y) {
      const distance=inside(x,z,outline) ? 0 : Math.min(...outline.map((p,i)=>
        distanceToEdge(x,z,p,outline[(i+1)%outline.length])[0]));
      if(distance>=9) return;
      const t=Math.min(1,(9-distance)/6);
      const weight=t*t*(3-2*t);
      return {distance,weight,y:mix(y,floor,weight)};
    },
  };
}

// The 18 m elevation grid crosses both uphill and downhill sides of these
// sites. Keep the adjoining sections, gate sills and yard at one local level.
function oldTownAprons(ground) {
  const sections=[];
  for (const site of [...reviewedHouses,...eastSites]) {
    const east=site.wings[0].east;
    // These apartment blocks now have a graded building pad, access lane
    // and bank on the same continuous grid. An extra pad on top of that
    // used to erase the slope, even across the adjacent driveway.
    if(east && !siteKeys[site.id])continue;
    if (!site.gallery && !east || passengerIds.has(site.id)) continue;
    const rings=site.wings.map(w=>w.outline);
    const corners=rings.flat();
    const levels=corners.map(([x,z])=>ground.heightAt(x,z)).sort((a,b)=>a-b);
    if(levels.at(-1)-levels[0]<.25 && !site.wings.some(w=>w.profile.baysR))continue;
    const floor=east ? (levels[0]+levels.at(-1))*.5 : levels[Math.floor(levels.length/2)];
    if(site.id==='230167148'){
      const ring=rings[0];
      rings.push([ring[1],ring[2],ring[3],ring[4]]); // enclosed playground
    }
    const [l,t,r,b]=extent(corners);
    const margin=east?12:site.id==='230167148'?15:site.id==='230569879'?5:9;
    sections.push({
      bounds:[l-margin,t-margin,r+margin,b+margin],
      gradeGround(x,z,y){
        let distance=Infinity;
        for(const ring of rings){
          if(inside(x,z,ring)){ distance=0; break; }
          for(let i=0;i<ring.length;i++)
            distance=Math.min(distance,distanceToEdge(x,z,ring[i],ring[(i+1)%ring.length])[0]);
        }
        if(distance>=margin)return;
        const v=Math.min(1,(margin-distance)/(margin-(east?2.6:3.8)));
        const weight=v*v*(3-2*v);
        return {distance,weight,y:mix(y,floor,weight)};
      }
    });
  }
  return sections;
}

function prepareCrossings(data, ground, scene) {
  const records = pavementTiles(ogonekPaving(plantPaving(data.paving)));
  const city = mechanicalCrossings(cityCrossingRoads(data, ground.heightAt, findPavement(records)));
  const plant = preparePlantCrossings(scene, plantSiteLayout, data.roads, data.plant?.ground?.polygon, ground.heightAt,
    (points, suspension) => bridgeDeck(points, ground, data.waterLevel, suspension).heightAt);
  city.push(...plant.outside);
  const sections = [...city, ...plant.roads].flatMap(road => road.sections);
  const index = crossingIndex();
  for (const section of sections) index.add(section, section.bounds);
  const terrainSections = [...crossingEnds(city), ...terraceGrades, squareSection, yunostiEkoilGrade(ground), yardGrade, northYardGrade, ...kosmoGrades, ...squareGrades, ...stopGrades(ground), oldInnerGrade, ...sections, ...schoolTerraces(ground), ...skalnyEducationGrades(ground), ...eastGrades(ground,data,inside,distanceToEdge), ...campusGround(data), ...collegeGrades(ground), ...yunostiGrades, ...oldRailGrade, foxTraktGrade, shoreCrossing, zavodskayaGrade, kdcGrade, leninaEntrance(ground), ...oldServiceGrade, ...cityChangeGrade, ...cityRenewGrade, ...cityShoreGrade, ...cityOaksGrade, ...cityUralGrade, ...cityErmakaGrade, ...cityFarmsGrade, ...cityStationsGrade, ...cityBoxesGrade, ...cityCultureGrade, ...oldAprons(data,ground), ...oldTownAprons(ground), ...oldRowSections(ground), ...waterWorksTerrainSections(data.waterLevel, distanceToEdge),
    ...ogonekTerrainSections(ground), ...museumTerrainSections(ground), ...skalnyMineTerrainSections(ground, distanceToEdge)];
  const terrain = crossingTerrain(data.terrain, ground, terrainSections);
  return { city, plant: plant.roads, terrain, paving: crossingPaving(records, crossingPavingMasks(city, [...avenue.masks,...frenchPlan.masks,...antMasks,...skalnyMinePavingMasks, kosm10Yard, ...laneMasks, ...stationMasks,...zavodskayaMasks,...oldRowMasks,...hospitalMasks,...yunostiEkoilMasks,...approach.masks,...valleyMasks])),
    heightAt(x, z) {
      let best;
      for (const section of index.at(x, z)) {
        const height = section.heightAt(x, z);
        if (height !== undefined && (best === undefined || height > best)) best = height;
      }
      return best;
    } };
}

function texture(draw, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

function grain(ctx, size, value, amount, randomSeed) {
  const random = seed(randomSeed);
  const pixels = ctx.createImageData(size, size);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const shade = value + (random() - 0.5) * amount;
    pixels.data.set([shade, shade, shade, 255], i);
  }
  ctx.putImageData(pixels, 0, 0);
}

// Keep positions in metres at full precision. Pack colour and unit normals
// before the city is uploaded to the graphics card (also used by the CPU view).
function compactSurface(geometry) {
  const {color, normal} = geometry.attributes;
  const n = new Int8Array(normal.array.length);
  for (let i=0; i<n.length; ++i) n[i] = Math.round(normal.array[i] * 127);
  geometry.setAttribute('normal', new THREE.BufferAttribute(n, 3, true));
  const c = new Uint16Array(color.array.length);
  for (let i=0; i<c.length; ++i) {
    const v = color.array[i];
    if (v<0 || v>1) return; // Preserve high dynamic range on lit signs.
    c[i] = v * 65535 + 0.5;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(c, 3, true));
}

function gridGeometry(nx, nz, x0, z0, step, height, colors, skip) {
  const positions = new Float32Array(nx * nz * 3);
  const linear = new Float32Array(positions.length);
  const uv = new Float32Array(nx * nz * 2);
  const indices = new Uint32Array((nx - 1) * (nz - 1) * 6);
  const channels=Float32Array.from({length:256},(_,i)=>new THREE.Color().setRGB(i/255,0,0,THREE.SRGBColorSpace).r);
  let count = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const p = j * nx + i;
      const x = x0 + i * step;
      const z = z0 + j * step;
      const k=p*3;
      positions[k]=x; positions[k+1]=height(p); positions[k+2]=z;
      linear[k]=channels[colors[k]]; linear[k+1]=channels[colors[k+1]]; linear[k+2]=channels[colors[k+2]];
      uv[p*2]=x/5.8; uv[p*2+1]=z/5.8;
      if (i + 1 < nx && j + 1 < nz && !(skip && skip[j * (nx - 1) + i])) {
        indices[count++]=p; indices[count++]=p+nx; indices[count++]=p+1;
        indices[count++]=p+1; indices[count++]=p+nx; indices[count++]=p+nx+1;
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(linear, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices.subarray(0, count), 1));
  geometry.computeVertexNormals();
  compactSurface(geometry);
  return geometry;
}

// Low-resolution backdrop beyond the walking perimeter. The triangles match
// the diagonal used for the tree roots and for the native Copernicus horizon.
function horizonBelt(edges){
  const group=new THREE.Group();
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  mat.shadowSide=THREE.DoubleSide;
  const tint=new THREE.Color();
  for(const {x,z,h,c,road} of edges){
    road?.forEach((points,index)=>{
      const mesh=new THREE.BufferGeometry();
      mesh.setAttribute('position',new THREE.Float32BufferAttribute(points,3));mesh.computeVertexNormals();
      group.add(new THREE.Mesh(mesh,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,color:index?0xa39680:0x747570})));
    });
    const a=atob(h),ink=atob(c),n=x.length*z.length;
    const y=new Int16Array(Uint8Array.from(a,s=>s.charCodeAt(0)).buffer);
    const position=new Float32Array(n*3),colors=new Float32Array(n*3),triangles=[];
    for(let j=0,k=0;j<z.length;j++)for(let i=0;i<x.length;i++,k++){
      position.set([x[i],.1*y[k],z[j]],k*3);
      tint.setRGB(ink.charCodeAt(k*3)/255,ink.charCodeAt(k*3+1)/255,ink.charCodeAt(k*3+2)/255,THREE.SRGBColorSpace);
      tint.toArray(colors,3*k);
      if(j+1<z.length&&i+1<x.length)triangles.push(k,k+x.length,k+1,k+1,k+x.length,k+x.length+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(position,3));
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));g.setIndex(triangles);g.computeVertexNormals();
    group.add(new THREE.Mesh(g,mat));
  }
  group.name='Дальние склоны';return group;
}
function terrainMesh(data, ground, season) {
  const [nx, nz] = data.size;
  const [x0, z0] = data.min;
  const skip = new Uint8Array((nx - 1) * (nz - 1));
  for (const p of ground.patches) {           // base cells under a fine inset are not drawn
    const [i0, j0, i1, j1] = p.cells;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) skip[j * (nx - 1) + i] = 1;
  }
  const grass = texture((ctx, size) => grain(ctx, size, 236, 34, 25));
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, map: grass });
  season.shade(material);
  lawnFinish(material);
  forestSoil(material);
  const group = new THREE.Group();
  westernGround(group,material,ground.west,gridGeometry);
  const base = new THREE.Mesh(gridGeometry(nx, nz, x0, z0, data.step, p => ground.heights[p] * 0.1,
    ground.colors, skip), material);
  // Shared positions and normals keep tile seams invisible. Each tile has
  // its own index and bounds, so it can be culled independently.
  const source=base.geometry, index=source.index.array, tiles=new Map();
  const side=64;
  for(let k=0;k<index.length;k+=6) {
    const p=index[k], i=Math.floor((p%nx)/side), j=Math.floor(p/(nx*side));
    const key=i+j*nx;
    if(!tiles.has(key)) tiles.set(key,{i,j,ids:[],lo:Infinity,hi:-Infinity});
    const t=tiles.get(key);
    for(let n=k;n<k+6;n++) {
      const id=index[n], y=source.attributes.position.array[id*3+1];
      t.ids.push(id);
      if(y<t.lo)t.lo=y;
      if(y>t.hi)t.hi=y;
    }
  }
  for(const {i,j,ids,lo,hi} of tiles.values()) {
    const geom=new THREE.BufferGeometry();
    for(const [key,attr] of Object.entries(source.attributes)) geom.setAttribute(key,attr);
    geom.setIndex(new THREE.BufferAttribute(new Uint32Array(ids),1));
    const x=x0+i*side*data.step, z=z0+j*side*data.step;
    geom.boundingSphere=new THREE.Box3(new THREE.Vector3(x,lo,z),
      new THREE.Vector3(x+side*data.step,hi,z+side*data.step)).getBoundingSphere(new THREE.Sphere());
    group.add(new THREE.Mesh(geom,material));
  }
  const patches=new Map(),rims=eastRims(data,source,material);
  for (const p of ground.patches) {
    const geom=gridGeometry(p.size[0], p.size[1], p.min[0], p.min[1], p.step,
      k => p.heights[k] * 0.01, p.sub ? plotColours(p,ground.colors,nx) : p.colors ?? decode(p.color));
    rims.index(p,geom);
    const key=geom.index.count>24000 ? 'site:'+p.id : Math.floor(p.min[0]/420)+':'+Math.floor(p.min[1]/420);
    if(!patches.has(key)) patches.set(key,[]);
    patches.get(key).push(geom);
  }
  const edges=rims.mesh();
  if(edges)group.add(edges);
  for(const [key,parts] of patches) {
    const mesh=new THREE.Mesh(parts.length===1 ? parts[0] : mergeGeometries(parts),material);
    mesh.name='Terrain inset '+key;
    group.add(mesh);
  }
  group.traverse(object => { object.receiveShadow = true; });
  return group;
}

const QUAD_UV_ABC = [[0, 0], [1, 0], [1, 1]], QUAD_UV_ACD = [[0, 0], [1, 1], [0, 1]];

export class Triangles {
  position = [];
  colors = [];
  uv = [];

  // Hot path of scene construction: explicit pushes instead of spreads and default-array allocations
  // (profiled 09.12.2026: ~6 s of ~13 s world build was spent here).
  face(a, b, c, color, uv) {
    if (a.length === 3 && b.length === 3 && c.length === 3) {
      this.position.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    } else {
      this.position.push(...a, ...b, ...c);
    }
    const { r, g } = color, blue = color.b;
    this.colors.push(r, g, blue, r, g, blue, r, g, blue);
    if (uv) this.uv.push(uv[0][0], uv[0][1], uv[1][0], uv[1][1], uv[2][0], uv[2][1]);
    else this.uv.push(0, 0, 0, 0, 0, 0);
  }

  quad(a, b, c, d, color, uv) {
    if (uv) {
      this.face(a, b, c, color, [uv[0], uv[1], uv[2]]);
      this.face(a, c, d, color, [uv[0], uv[2], uv[3]]);
    } else {
      this.face(a, b, c, color, QUAD_UV_ABC);
      this.face(a, c, d, color, QUAD_UV_ACD);
    }
  }

  mesh(material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    if (!material?.isMeshLambertMaterial || material.map || material.alphaMap)
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geometry.computeVertexNormals();
    if (this.position.length >= 1800) compactSurface(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    return mesh;
  }
}

export function polygon(batch, rings, height, color) {
  const vectors = rings.map(loop => loop.map(([x, z]) => new THREE.Vector2(x, -z)));
  const faces = THREE.ShapeUtils.triangulateShape(vectors[0], vectors.slice(1));
  const vertices = vectors.flat().map(({ x, y }) => [x, typeof height==='function' ? height(x,-y) : height, -y]);
  for (const [a, b, c] of faces) batch.face(vertices[a], vertices[b], vertices[c], color);
}

function sky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      sun: { value: sunlight },
      horizon: { value: new THREE.Color(fogColor) },
      zenith: { value: new THREE.Color(0x619dc5) },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 direction;
      uniform vec3 sun, horizon, zenith;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 s = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), s.x),
                   mix(hash(i + vec2(0,1)), hash(i + 1.0), s.x), s.y);
      }
      void main() {
        vec3 dir = normalize(direction);
        float elevation = max(dir.y, 0.0);
        vec3 color = mix(horizon, zenith, pow(elevation, .62));
        float light = max(dot(dir, sun), 0.0);
        color += vec3(.24, .16, .095) * pow(light, 9.0);
        vec2 q = dir.xz / (.18 + elevation) * 4.0 + vec2(5.1, 4.8);
        float cloud = noise(q) * .57 + noise(q * 2.05) * .24
                      + noise(q * 4.1) * .12 + noise(q * 8.2) * .06;
        float alpha = smoothstep(.53, .77, cloud) * smoothstep(.02, .24, elevation);
        color = mix(color, vec3(.91, .94, .94), alpha * .89);
        color += vec3(.88, .66, .38) * smoothstep(.9992, .9997, light);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(4200, 32, 20), material);
  mesh.renderOrder = -100;
  mesh.frustumCulled = false;
  return mesh;
}

function waterMesh(bodies) {
  const surface = new Triangles();
  const blue = new THREE.Color(0x497b85);
  for (const [outline, level] of bodies) {
    // The upper Usva and Vilva rise upstream. The channel and its islands use the same bank profile.
    if (Array.isArray(level)) {
      const [base,dx,dz,left,top]=level;
      polygon(surface,outline,(x,z)=>base+Math.max(0,left-x)*dx+Math.max(0,top-z)*dz,blue);
    } else if(level?.banks) {
      // Bank vertices carry the longitudinal water profile through every meander.
      let i=0;
      if(level.faces){
        const vertices=outline.flat().map(([x,z])=>[x,level.banks[i++],z]),v=level.faces;
        for(let j=0;j<v.length;j+=3)surface.face(vertices[v[j]],vertices[v[j+1]],vertices[v[j+2]],blue);
      }else polygon(surface,outline,()=>level.banks[i++],blue);
      if(i!==level.banks.length)throw Error('Не совпали отметки берегов');
      // Carry the water just under the banks where the terrain cuts through a sloping edge.
      // The plan and footpath tests keep the surveyed waterline.
      let offset=0;
      for(const [index,loop] of outline.entries()) {
        let area=0;
        const n=loop.length;
        for(let j=0;j<n;j++){
          const a=loop[j],b=loop[(j+1)%n];
          area+=a[0]*b[1]-a[1]*b[0];
        }
        const side=(index?-1:1)*Math.sign(area);
        const rim=loop.map(([x,z],j)=>{
          const a=loop[(j+n-1)%n],b=loop[(j+1)%n],dx=b[0]-a[0],dz=b[1]-a[1];
          const spring=(Math.hypot(x-8437,z-2526)<51||Math.hypot(x-10745,z-2544)<55);
          const k=side*(spring?.62:.98)/Math.max(1e-5,Math.hypot(dx,dz));
          const y=level.banks[offset+j];
          return [[x,y,z],[x+k*dz,y-.027,z-k*dx]];
        });
        for(let j=0;j<n;j++){
          const [a,b]=rim[j],[c,d]=rim[(j+1)%n];
          surface.quad(a,c,d,b,blue);
        }
        offset+=n;
      }
    } else polygon(surface,outline,level,blue);
  }
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog, { time: { value: 0 }, sun: { value: sunlight } },
    ]),
    vertexShader: `
      #include <fog_pars_vertex>
      varying vec3 point;
      void main() {
        point = (modelMatrix * vec4(position, 1.0)).xyz;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: `
      #include <fog_pars_fragment>
      varying vec3 point;
      uniform float time;
      uniform vec3 sun;
      float pebbles(vec2 uv) {
        vec2 i=floor(uv),s=fract(uv);
        s=s*s*(3.0-2.0*s);
        vec4 dots=dot(i,vec2(.06711056,.00583715))+vec4(0.,.06711056,.00583715,.07294771);
        vec4 r=fract(52.982*fract(dots));
        return mix(mix(r.x,r.y,s.x),mix(r.z,r.w,s.x),s.y);
      }
      void main() {
        vec2 p = point.xz;
        bool valley = p.x>5737.8 || p.x< -8009.4 || (p.x< -4300.0 && p.y>2100.);
        if(valley){
          vec2 u=p-vec2(10745.,2544.);
          p+=vec2(pebbles(u*.59+time*.1)-.5,pebbles(u*.43-time*.16)-.5)*2.62;
        }
        vec2 a = vec2(.37, .82), b = vec2(.91, -.37);
        float wave = sin(dot(p, a) + time * 1.65);
        float crosswave = sin(dot(p, b) * 1.73 + time * 2.1);
        float ripple = cos(dot(p, vec2(.85, 1.55)) * 2.05 - time * 2.45);
        float chop = 1.0 - smoothstep(70.0, 260.0, distance(cameraPosition, point));
        vec3 n = normalize(vec3((wave * .035 + crosswave * .025 + ripple * .014) * chop,
                                1.0, (wave * .042 - crosswave * .028) * chop));
        vec3 eye = normalize(cameraPosition - point);
        float fresnel = pow(1.0 - max(dot(n, eye), 0.0), 3.2);
        p=point.xz;
        vec3 color = mix(vec3(.052, .157, .152), vec3(.36, .51, .54), fresnel);
        if(valley){
          vec2 u=p-vec2(10745.,2544.);
          float curve=.45+.47*pebbles(u*.033+n.xz*.42);
          vec3 reflected=mix(vec3(.131,.211,.167),vec3(.39,.54,.555),curve);
          color=mix(vec3(.037,.123,.115),reflected,fresnel);
        }
        if(p.x>8300.0 && p.x<10765.0 && p.y>2515.0 && p.y<2605.0) {
          bool smallBasin=p.x<8500.0;
          vec2 v=p-(smallBasin ? vec2(8437.17,2526.59) : vec2(10746.2,2543.7));
          float r=length(v/(smallBasin ? vec2(6.,3.69) : vec2(11.7,8.01)));
          float bed=1.75*pebbles(v*1.63+n.xz*3.1)+pebbles(v*5.6+n.xz*4.)+pebbles(v*.44)-1.8;
          float shelf=smoothstep(.33,1.18,r+.062*bed+.035*wave);
          vec3 pool=mix(vec3(.026,.31,.34),vec3(.075,.459,.35),smoothstep(.06,.51,r));
          pool=mix(pool,vec3(.133,.183,.099),shelf*shelf);
          pool+=vec3(.024,.038,.044)*bed*chop;
          color=mix(color,mix(pool,vec3(.36,.51,.54),fresnel*.84),1.-smoothstep(.9,2.04,r));
        }
        color += wave * .006 * chop + crosswave * .003 * chop;
        float reflection = max(dot(reflect(-sun, n), eye), 0.0);
        color += vec3(.68, .60, .42) * pow(reflection, 90.0) * .55;
        gl_FragColor = vec4(color, 1.0);
        #include <fog_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return surface.mesh(mat);
}

function distanceToEdge(x, z, a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq === 0 ? 0 : clamp(((x - a[0]) * dx + (z - a[1]) * dz) / lengthSq, 0, 1);
  return [Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), t];
}

function inside(x, z, loop) {
  let hit = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [ax, az] = loop[i];
    const [bx, bz] = loop[j];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) hit = !hit;
  }
  return hit;
}

function inArea(x, z, rings) {
  return inside(x, z, rings[0]) && !rings.slice(1).some(hole => inside(x, z, hole));
}

function boxGrid(size = 32) {
  const grid = new Map();
  return {
    insert(rings) {
      const x = rings[0].map(p => p[0]);
      const z = rings[0].map(p => p[1]);
      for (let i = Math.floor((Math.min(...x) - 0.4) / size); i <= Math.floor((Math.max(...x) + 0.4) / size); i++) {
        for (let j = Math.floor((Math.min(...z) - 0.4) / size); j <= Math.floor((Math.max(...z) + 0.4) / size); j++) {
          const key = `${i}:${j}`;
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push(rings);
        }
      }
    },
    near(x, z) {
      return grid.get(`${Math.floor(x / size)}:${Math.floor(z / size)}`) || [];
    },
  };
}

function blockLevel(rings,ground) {
  const elevations=rings[0].map(([x,z])=>ground.heightAt(x,z));
  const grade=elevations.reduce((sum,y)=>sum+y,0)/elevations.length;
  let low=Math.min(...elevations);
  // Long walls can bridge a hollow with both corners on solid ground.
  for(const loop of rings)for(let i=0;i<loop.length;i++){
    const [x,z]=loop[i],[a,b]=loop[(i+1)%loop.length];
    const count=Math.ceil(Math.hypot(a-x,b-z)/1.35);
    for(let j=0;j<count;j++)low=Math.min(low,ground.heightAt(x+(a-x)*j/count,z+(b-z)*j/count));
  }
  return {floor:low-.27,grade};
}

function buildingsMesh(data, profiles, ground, group, standingHalls, reviewedGround, district, lamps, yunostiHomes) {
  const collision = boxGrid();
  // Use the exact tread planes of the rendered flights. Flights in the
  // close-up facade cells register once when the cell becomes visible.
  const porches=boxGrid(16);
  collision.flight=(f,l,r,landing,tread,top,drop,n,era)=>{
    const [x,y,z]=f.point(l,top,0),[a,,b]=f.point(r,top,0);
    const dx=(a-x)/(r-l),dz=(b-z)/(r-l),run=landing+tread*(n-1);
    const corners=[[x,z],[a,b],[a+dz*run,b-dx*run],[x+dz*run,z-dx*run]];
    const stairs=[corners];
    stairs.era=era;
    stairs.level=(u,v)=>{
      const along=(u-x)*dx+(v-z)*dz,out=(u-x)*dz-(v-z)*dx;
      if(along<0||along>r-l||out<0||out>run)return;
      return y-Math.max(0,Math.ceil((out-landing)/tread))*drop;
    };
    porches.insert(stairs);
  };
  collision.porchAt=(x,z)=>{
    for(const stairs of porches.near(x,z)){
      if(stairs.era&&stairs.era!==collision.era)continue;
      const level=stairs.level(x,z);
      if(level!==undefined)return level;
    }
  };
  const architecture = cityArchitecture(group, { Triangles, polygon, flight:collision.flight, yunostiHomes });
  const quarter = neighbourhood(group, reviewedGround, { Triangles, polygon, collision, lamps, texture });
  const oldStreets=oldDistrict(group,reviewedGround,{Triangles,polygon,collision});
  const palette = {
    urban: [0xcfbd99, 0xd8d3bc, 0xbd937b, 0xcdb58b, 0xbcc1b4, 0xa6a19a, 0xcbab92],
    house: [0xb99e78, 0xb28a64, 0xd0bd9c, 0xa68668, 0xb2b999, 0xc99d82, 0xafbaa7],
    works: [0xb5aaa1, 0xa8b1b0, 0xc1ba9f, 0xb08778, 0xc3c0b0],
  };
  const roofPalette = [0x777973, 0x596965, 0x7b6756, 0x775650, 0x6f7778, 0x8a8278];
  const cityBatches = [new Triangles(), new Triangles(), new Triangles()];
  const distantShops = [new Triangles(), new Triangles(), new Triangles()];
  placeReviewedHouses(architecture, reviewedGround, collision, district);
  riverHouse(cityBatches[0],collision,reviewedGround.heightAt);
  district.finish();
  for (const building of data) {
    const [kind, mappedHeight, flatRings, id] = building;
    const [walls, roofs, border] = district.shops[id] ? distantShops : cityBatches;
    const rings = flatRings.map(pairs);
    const outline = rings[0];
    const hall = standingHalls.get(building);
    // The courtyard block has been located by sight lines independently of the modern street map.
    if (hall?.walkRings) {
      for (const ring of hall.walkRings) collision.insert([ring]);
    } else if (!hall?.overhead && !quarter.openPlan(id) && !oldOpenPlan(id)) collision.insert(hall && (String(id) === '230581207' || String(id) === '230581218') ? hall.rings : rings);
    if (standingHalls.has(building)) continue;
    if (String(id)==='224365074'||String(id)==='1386031960') continue;
    const profile = profiles[id];
    if (profile?.byPhoto || profile?.byProject || profile && !profile.facade && profile.shape !== 'catalog') {
      architecture.add(outline, profile, reviewedGround, fitHouse(outline,profile,reviewedGround));
      continue;
    }
    if (quarter.add(String(id), rings)) continue;
    if (oldStreets.add(String(id),rings[0])) continue;
    const height = profile && !profile.estimatedFloors ? profile.eave : mappedHeight;
    const {floor,grade}=blockLevel(rings,reviewedGround);
    if(String(id)==='231448647'){
      riversideBrick(walls,outline,grade);
      continue;
    }
    const ceiling = grade + height;
    const random = seed(Number(id));
    const wallColor = new THREE.Color(palette[kind][Math.floor(random() * palette[kind].length)]);
    const roofColor = new THREE.Color(roofPalette[Math.floor(random() * roofPalette.length)]);
    const trim = wallColor.clone().multiplyScalar(0.64);
    for (const loop of rings) {
      for (let i = 0; i < loop.length; i++) {
        const [x, z] = loop[i];
        const [ex, ez] = loop[(i + 1) % loop.length];
        const base = Math.max(floor, Math.min(grade + 0.42, ceiling - 0.6));
        walls.quad([x, base, z], [ex, base, ez], [ex, ceiling, ez], [x, ceiling, z], wallColor);
        border.quad([x, floor, z], [ex, floor, ez], [ex, base, ez], [x, base, z], trim);
      }
    }
    if (kind === 'house' && outline.length === 4 && rings.length === 1) {
      const long = Math.hypot(outline[1][0] - outline[0][0], outline[1][1] - outline[0][1]);
      const short = Math.hypot(outline[2][0] - outline[1][0], outline[2][1] - outline[1][1]);
      const start = long >= short ? 0 : 1;
      const [a, b, c, d] = outline.slice(start).concat(outline.slice(0, start)).map(([x, z]) => [x, ceiling, z]);
      const peak = ceiling + clamp(Math.min(long, short) * 0.27, 0.65, 2.9);
      const ridge1 = [(a[0] + d[0]) / 2, peak, (a[2] + d[2]) / 2];
      const ridge2 = [(b[0] + c[0]) / 2, peak, (b[2] + c[2]) / 2];
      roofs.quad(a, b, ridge2, ridge1, roofColor);
      roofs.quad(ridge1, ridge2, c, d, roofColor.clone().multiplyScalar(0.90));
      border.face(a, ridge1, d, wallColor);
      border.face(c, ridge2, b, wallColor);
    } else {
      polygon(roofs, rings, ceiling, roofColor);
    }
  }
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const [batches,parent] of [[cityBatches,group],[distantShops,district.far]]) {
    for(const batch of batches){
      if(!batch.position.length)continue;
      const mesh = batch.mesh(material);
      mesh.castShadow = true;
      parent.add(mesh);
    }
  }
  quarter.finish();
  oldStreets.finish();
  collision.updateQuarter=(x,z)=>{quarter.update(x,z);oldStreets.update(x,z);};
  collision.updateHouses=architecture.update;
  collision.stageHouses=architecture.stage;
  return collision;
}

function denseLine(points, spacing = 5) {
  const dense = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / spacing);
    for (let j = 1; j <= count; j++) dense.push([mix(a[0], b[0], j / count), mix(a[1], b[1], j / count)]);
  }
  return dense;
}

function edges(points, halfWidth, height, offset = 0) {
  // Reuse the centerline direction at joins so no gaps open when the road bends.
  return points.map(([x, z], i) => {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dz = next[1] - prev[1];
    const length = Math.hypot(dx, dz) || 1;
    const vx = -dz / length;
    const vz = dx / length;
    return [offset - halfWidth, offset + halfWidth].map(width => {
      const sideX = x + vx * width;
      const sideZ = z + vz * width;
      return [sideX, height(sideX, sideZ), sideZ];
    });
  });
}

function ribbon(batch, line, width, height, color, offset = 0) {
  const sides = edges(line, width / 2, height, offset);
  for (let i = 1; i < sides.length; i++) {
    const [a, b] = sides[i - 1];
    const [c, d] = sides[i];
    batch.quad(a, c, d, b, color, [a, c, d, b].map(([x, , z]) => [x / 8, z / 8]));
  }
}

class Props {
  instances = [];

  bar(a, b, width, color, depth = width) {
    const pointA = new THREE.Vector3(...a);
    const pointB = new THREE.Vector3(...b);
    const axis = pointB.clone().sub(pointA);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize());
    const center = pointA.addScaledVector(axis, 0.5);
    const matrix = new THREE.Matrix4().compose(center, quaternion, new THREE.Vector3(width, axis.length(), depth));
    this.instances.push([matrix, color]);
  }

  addTo(scene) {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial(), this.instances.length);
    this.instances.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color);
    });
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }
}

function bridgeDeck(points, ground, waterLevel, suspension, heights) {
  const a = points[0];
  const b = points.at(-1);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (heights) {   // overpass piece with its own deck profile (prepare.py "overpasses")
    return { a, b, length, heightAt: (x, z) => mix(heights[0], heights[1], distanceToEdge(x, z, a, b)[1]) + 0.22 };
  }
  const y1 = ground.heightAt(...a);
  const y2 = ground.heightAt(...b);
  const clearance = Math.min(suspension ? 3.4 : 4.2, length * 0.12);
  const deck = Math.max(waterLevel + clearance, (y1 + y2) * 0.5, 0);
  return {
    a, b, length,
    heightAt(x, z) {
      const [, t] = distanceToEdge(x, z, a, b);
      const ramp = clamp(Math.min(t, 1 - t) * length / (suspension ? 13 : 19), 0, 1);
      return mix(mix(y1, y2, t), deck, ramp * ramp * (3 - 2 * ramp)) + 0.22;
    },
  };
}

function bridgeDetails(deck, width, suspension, props) {
  const { a, b, length, heightAt } = deck;
  if (length < 6) return;
  const off = [-((b[1] - a[1]) / length), (b[0] - a[0]) / length];
  const color = new THREE.Color(suspension ? 0x46768b : 0x727d78);
  const cableColor = new THREE.Color(0x5d625c);
  const railWidth = width / 2 + 0.08;
  const count = Math.ceil(length / (suspension ? 3.7 : 6.5));
  const point = (t, side, raised) => {
    const x = mix(a[0], b[0], t) + off[0] * railWidth * side;
    const z = mix(a[1], b[1], t) + off[1] * railWidth * side;
    return [x, heightAt(x, z) + raised, z];
  };
  for (const side of [-1, 1]) {
    for (let i = 1; i <= count; i++) {
      const prev = (i - 1) / count;
      const t = i / count;
      props.bar(point(t, side, 0), point(t, side, 1.08), 0.08, color);
      props.bar(point(prev, side, 1.08), point(t, side, 1.08), 0.085, color);
      props.bar(point(prev, side, 0.5), point(t, side, 0.5), 0.045, color);
      if (suspension) {
        const cable = value => 2.0 + 8.8 * Math.pow(2 * value - 1, 2);
        props.bar(point(prev, side, cable(prev)), point(t, side, cable(t)), 0.067, cableColor);
        props.bar(point(t, side, 0.1), point(t, side, cable(t)), 0.032, cableColor);
      }
    }
  }
  if (suspension) {
    const steel = new THREE.Color(0xc5cdca);
    const concrete = new THREE.Color(0x89867b);
    for (const end of [0, 1]) {
      const endY = 11.0;
      props.bar(point(end, 0, -2.25), point(end, 0, 0.14), width + 0.65, concrete, 1.9);
      for (const side of [-1, 1]) {
        props.bar(point(end, side * 1.30, -1.15), point(end, side * 0.81, endY), 0.29, steel);
      }
      for (const y of [3.4, 5.8, 8.2, 10.6]) {
        const base = 1.29 - y * 0.038;
        props.bar(point(end, -base, y), point(end, base, y), 0.16, steel);
        if (y < 10.6) {
          props.bar(point(end, -base, y), point(end, base - 0.09, y + 2.4), 0.12, steel);
          props.bar(point(end, base, y), point(end, -base + 0.09, y + 2.4), 0.12, steel);
        }
      }
    }
  }
}

// Overpasses (prepare.py "overpasses", 08.12.2026): the bridge over the Chusovaya and the station yard (deck 7.6 m above
// the rails) and its ramps. A ramp piece more than 3 m above the ground is a viaduct like the bridge (concrete beams on
// piers, cast-iron railing with a W-beam guard rail in front, lamps, the yellow gas pipe outside the railing on the west
// side with U-shaped expansion loops — Street View 09.2014 from the curve to Французская); lower pieces stand on an
// earth embankment 1:1.5 with a guard rail.
function overpassMeshes(list, { ground, waterLevel, surfaces, lines, props, bridges, asphalt, white }) {
  const concrete = new THREE.Color(0x8d8a80);
  const concreteDark = new THREE.Color(0x6f6c64);
  const iron = new THREE.Color(0x272a28);
  const guard = new THREE.Color(0xb9bdb6);
  const zinc = new THREE.Color(0xa7aba6);
  const lampPole = new THREE.Color(0x8e938f);
  const gasPipe = new THREE.Color(0xd9c98f);
  const bankGrass = new THREE.Color(0x7c8656);
  const bankEarth = new THREE.Color(0x857a63);
  const ELEVATED = 3;
  for (const o of list ?? []) {
    const points = pairs(o.flat);
    const lift = o.kind === 'avenue' ? 0.26 : 0.19;
    const half = o.width / 2;
    const outer = points.at(-1)[1] - points[0][1] > 0 ? 1 : -1;   // side sign of the west edge (pipe, lamps)
    const above = (p, h) => h - ground.heightAt(p[0], p[1]);
    let run = 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const deck = bridgeDeck([a, b], ground, waterLevel, false, [o.heights[i - 1], o.heights[i]]);
      if (deck.length < 0.3) continue;
      const elevated = !o.bank || Math.min(above(a, o.heights[i - 1]), above(b, o.heights[i])) > ELEVATED;
      bridges.push({ ...deck, width: o.width + 1.6, lift });
      const height = (x, z) => deck.heightAt(x, z) + lift;
      const dense = denseLine([a, b], 4);
      ribbon(surfaces, dense, o.width, height, asphalt);
      if (o.kind === 'avenue') {
        const paint = (x, z) => height(x, z) + 0.024;
        for (let k = 1; k < dense.length; k += 2) ribbon(lines, [dense[k - 1], dense[k]], 0.11, paint, white);
      }
      const nx = -(b[1] - a[1]) / deck.length, nz = (b[0] - a[0]) / deck.length;
      const at = (t, side, y = 0) => {
        const x = mix(a[0], b[0], t) + nx * side, z = mix(a[1], b[1], t) + nz * side;
        return [x, deck.heightAt(mix(a[0], b[0], t), mix(a[1], b[1], t)) + y, z];
      };
      const every = (step, offset, draw) => {        // positions along the whole overpass, not per segment
        for (let d = Math.ceil((run - offset) / step) * step + offset - run; d < deck.length; d += step) {
          draw(d / deck.length, run + d);
        }
      };
      const steps = Math.max(1, Math.ceil(deck.length / 4));
      for (let k = 0; k < steps; k++) {
        const t0 = k / steps, t1 = (k + 1) / steps;
        for (const side of [-1, 1]) {
          const edge = side * (half + 0.55);
          surfaces.quad(at(t0, edge, 0.32), at(t1, edge, 0.32), at(t1, side * half, 0.32), at(t0, side * half, 0.32), guard);
          if (elevated) {
            const lower = at(t0, edge, -1.4), lower1 = at(t1, edge, -1.4);
            if (side < 0) surfaces.quad(at(t0, edge, 0.32), lower, lower1, at(t1, edge, 0.32), concrete);
            else surfaces.quad(at(t0, edge, 0.32), at(t1, edge, 0.32), lower1, lower, concrete);
            // W-beam guard rail in front of the railing (both faces)
            const w = side * (half - 0.12);
            const q = [at(t0, w, 0.5), at(t1, w, 0.5), at(t1, w, 0.84), at(t0, w, 0.84)];
            surfaces.quad(q[0], q[1], q[2], q[3], zinc);
            surfaces.quad(q[3], q[2], q[1], q[0], zinc);
          }
        }
        if (elevated) {
          surfaces.quad(at(t0, -(half + 0.55), -1.4), at(t0, half + 0.55, -1.4),
            at(t1, half + 0.55, -1.4), at(t1, -(half + 0.55), -1.4), concreteDark);
        }
      }
      for (const side of [-1, 1]) {
        const edge = side * (half + 0.45);
        if (elevated) {
          // cast-iron railing: posts every 2.4 m, three rails, a lozenge in every bay; W-beam posts every 4 m
          every(2.4, 0, t => props.bar(at(t, edge, 0.32), at(t, edge, 1.45), 0.08, iron));
          every(1.2, 0.6, t => {
            const dt = 0.45 / deck.length;
            props.bar(at(t - dt, edge, 0.72), at(t, edge, 0.96), 0.03, iron);
            props.bar(at(t, edge, 0.96), at(t + dt, edge, 0.72), 0.03, iron);
            props.bar(at(t + dt, edge, 0.72), at(t, edge, 0.48), 0.03, iron);
            props.bar(at(t, edge, 0.48), at(t - dt, edge, 0.72), 0.03, iron);
          });
          for (const y of [0.42, 1.0, 1.42]) props.bar(at(0, edge, y), at(1, edge, y), 0.06, iron);
          every(4, 0, t => props.bar(at(t, side * (half - 0.05), 0.3), at(t, side * (half - 0.05), 0.82), 0.1, zinc));
        } else {
          every(4.8, 0, t => props.bar(at(t, edge, 0.3), at(t, edge, 1.05), 0.1, guard));
          props.bar(at(0, edge, 0.85), at(1, edge, 0.85), 0.12, guard);
        }
      }
      if (elevated) {
        every(24, 12, t => {
          const tops = [-1, 1].map(side => at(t, side * (half - 1.4), -1.4));
          for (const top of tops) {
            const floor = Math.max(ground.heightAt(top[0], top[2]), waterLevel - 1) - 0.5;
            if (top[1] - floor > 2) props.bar([top[0], floor, top[2]], top, 1.1, concrete, 1.1);
          }
          props.bar(at(t, -(half - 0.4), -1.75), at(t, half - 0.4, -1.75), 0.9, concreteDark);
        });
      }
      // gas pipe outside the west railing at its top, on brackets; expansion loops every 150 m
      const pipe = outer * (half + 0.95), pipeY = 1.5;
      props.bar(at(0, pipe, pipeY), at(1, pipe, pipeY), 0.2, gasPipe);
      every(6, 3, t => props.bar(at(t, outer * (half + 0.5), 1.0), at(t, pipe, pipeY - 0.18), 0.07, iron));
      every(150, 55, t => {
        const dt = 1.3 / deck.length;
        if (t - dt < 0 || t + dt > 1) return;
        props.bar(at(t - dt, pipe, pipeY), at(t - dt, pipe, pipeY + 2.6), 0.2, gasPipe);
        props.bar(at(t + dt, pipe, pipeY), at(t + dt, pipe, pipeY + 2.6), 0.2, gasPipe);
        props.bar(at(t - dt, pipe, pipeY + 2.6), at(t + dt, pipe, pipeY + 2.6), 0.2, gasPipe);
      });
      // lamps on the west edge every 32 m, the arm over the carriageway
      every(32, 16, t => {
        const base = outer * (half + 0.3), arm = outer * (half - 1.7);
        const top = at(t, base, 10.2);
        props.bar(at(t, base, 0.32), top, 0.18, lampPole);
        props.bar(top, at(t, arm, 10.6), 0.09, lampPole);
        props.bar(at(t, arm, 10.5), at(t, outer * (half - 2.4), 10.45), 0.3, guard, 0.2);
      });
      run += deck.length;
    }
    if (o.bank) {
      // embankment slopes along the low part of the ramp, normals averaged at the vertices (no wedge gaps at bends)
      const line = [];
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
        for (let k = i === 1 ? 0 : 1; k <= n; k++) {
          line.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n), mix(o.heights[i - 1], o.heights[i], k / n) + 0.22]);
        }
      }
      const low = line.map(p => above(p, p[2]) <= ELEVATED + 0.3);
      const rows = line.map((p, j) => {
        const prev = line[Math.max(0, j - 1)], next = line[Math.min(line.length - 1, j + 1)];
        const length = Math.hypot(next[0] - prev[0], next[1] - prev[1]) || 1;
        const nx = -(next[1] - prev[1]) / length, nz = (next[0] - prev[0]) / length;
        return [-1, 1].map(side => {
          const top = [p[0] + nx * side * (half + 0.55), p[2] + 0.3, p[1] + nz * side * (half + 0.55)];
          const drop = Math.max(0, top[1] - ground.heightAt(top[0], top[2]));
          const fx = p[0] + nx * side * (half + 0.55 + 1.5 * drop), fz = p[1] + nz * side * (half + 0.55 + 1.5 * drop);
          return [top, [fx, ground.heightAt(fx, fz) - 0.25, fz]];
        });
      });
      const mixed = bankEarth.clone().lerp(bankGrass, 0.6);
      for (let j = 1; j < rows.length; j++) {
        if (!low[j - 1] && !low[j]) continue;
        for (const side of [0, 1]) {
          const [t0, f0] = rows[j - 1][side], [t1, f1] = rows[j][side];
          surfaces.quad(t0, f0, f1, t1, j % 3 ? bankGrass : mixed);
        }
        if (low[j - 1] !== low[j]) {                 // abutment wall where the viaduct lands on the bank
          const [l, r] = rows[low[j] ? j : j - 1];
          surfaces.quad(l[0], r[0], r[1], l[1], concrete);
          surfaces.quad(l[1], r[1], r[0], l[0], concrete);
        }
      }
    }
  }
}

function streetsMesh(data, waterLevel, ground, scene, draped, plantFence, overpasses = [], transport, obstructed = () => false, crossings) {
  const surfaces = new Triangles();
  const lines = new Triangles();
  const props = new Props();
  const grit = texture((ctx, size) => grain(ctx, size, 232, 44, 170));
  const asphaltMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, map: grit, side: THREE.DoubleSide });
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const { roadPoints, replaced, walkways, update } = rebuildBridges({
    roads: data, overpasses, at: ground.heightAt, water: waterLevel, scene, Triangles, asphaltMaterial, material,
  });
  const traffic = renderTransport(transport, scene, ground.heightAt, Triangles, asphaltMaterial, material, roadPoints,
    data, plantFence, obstructed, crossings?.city, crossings?.terrain.heightAt);
  const bridges = [...walkways, ...traffic.walking];
  const labels = [];
  const asphalt = new THREE.Color(0x777d7b);
  const paving = new THREE.Color(0xb6ad93);
  const shoulders = new THREE.Color(0xb9b5a5);
  const white = new THREE.Color(0xded8c4);
  const bed = new THREE.Color(0x8e8679);
  const railColor = new THREE.Color(0x5e625f);
  for (const [index, road] of data.entries()) {
    const [kind, width, name, bridge, suspension, flat, localSurface, maxGrade] = road;
    // The southeast checkpoint owns both spans and the stairs. A generic
    // river deck here would join the ends of an L-shaped span at road level.
    if (bridge && kind === 'path' && isMillFootbridge(flat)) continue;
    const points = roadPoints.get(road) ?? pairs(flat);
    if (points.length < 2) continue;
    if (name) labels.push({ name, points });
    if (bridge && kind!=='rail' && valleySpan(flat)) continue;
    if (traffic.railRows.has(index) || traffic.roadRows.has(index)) continue;
    if (draped && !localSurface && !bridge && kind !== 'rail') continue;
    const deck = bridge ? bridgeDeck(points, ground, waterLevel, suspension) : null;
    const base = deck ? deck.heightAt : localSurface && flat[0]>7850 ? crossings.terrain.heightAt : ground.heightAt;
    const lift = { path: 0.15, rail: 0.23, street: 0.19, avenue: 0.26 }[kind];
    const height = (x, z) => base(x, z) + lift;
    if (bridge && kind !== 'rail') {
      bridges.push({ ...deck, width, lift });
      bridgeDetails(deck, width, suspension, props);
    }
    if (kind === 'rail') {
      const railHeight = (x, z) => height(x, z) + 0.07;
      // rails inside the plant fence are drawn by plant_site.js (ballast, sleepers, switches)
      for (const part of splitPlantRails(points, plantFence, false)) {
        if (maxGrade) {
          drawGradedRail(lines, part, base, maxGrade);
          continue;
        }
        const dense = denseLine(part);
        ribbon(surfaces, dense, width, height, bed);
        ribbon(lines, dense, 0.13, railHeight, railColor, 0.76);
        ribbon(lines, dense, 0.13, railHeight, railColor, -0.76);
      }
    } else {
      const dense = denseLine(points);
      if (kind === 'avenue' && !bridge) {
        ribbon(surfaces, dense, width + 2.3, (x, z) => height(x, z) - 0.06, shoulders);
      }
      ribbon(surfaces, dense, width, height, kind === 'path' ? paving : asphalt);
      if (kind === 'avenue') {
        const paint = (x, z) => height(x, z) + 0.024;
        for (let i = 1; i < dense.length; i += 3) ribbon(lines, [dense[i - 1], dense[i]], 0.11, paint, white);
      }
      if (suspension) {
        const seam = (x, z) => height(x, z) + 0.017;
        const wood = paving.clone().multiplyScalar(0.71);
        for (let i = 0; i < 4; i++) ribbon(lines, dense, 0.05, seam, wood, (i - 1.5) * width / 4);
      }
    }
  }
  overpassMeshes(overpasses.filter(o => !replaced.has(o)), { ground, waterLevel, surfaces, lines, props, bridges, asphalt, white });
  scene.add(surfaces.mesh(asphaltMaterial));
  scene.add(lines.mesh(material));
  props.addTo(scene);
  return { bridges, labels, update(x, z, y) {
    update(x, z, y);
    traffic.update(x, z);
  } };
}

function bridgeAt(bridges, x, z, feet = Infinity) {
  for (const bridge of bridges) {
    if(bridge.active && !bridge.active())continue;
    if (bridge.contains) {
      if ((bridge.feetAware?bridge.contains(x,z,feet):bridge.contains(x, z)) && (!bridge.layered || feet > bridge.heightAt(x, z) - 3.4)) return bridge;
    } else if (distanceToEdge(x, z, bridge.a, bridge.b)[0] < bridge.width * 0.5 + 0.12) return bridge;
  }
  return null;
}

// Plant kinds (see tools/nature.py): 0 broadleaf, 1 spruce, 2 birch, 3 pine,
// 4 poplar, 5 rowan/apple, 6 shrub, 7 willow. Each kind keeps its own silhouette.
const PLANT_COLORS = [
  [0x4e7148, 0x5a7945, 0x6b854d, 0x5f7c4a, 0x55744a, 0x718c59],
  [0x34573f, 0x3b6146, 0x2f5039, 0x41664a, 0x375a42, 0x3e5d44],
  [0x7c9a4f, 0x86a257, 0x8fa85b, 0x759249, 0x98a95d, 0x80a052],
  [0x3f5f45, 0x46684a, 0x3a5841, 0x4d6c4c, 0x42634a, 0x48654b],
  [0x617d47, 0x6b874e, 0x5c7944, 0x738a51, 0x66814a, 0x5f7a49],
  [0x5c7a42, 0x678446, 0x6e8a4b, 0x7a8545, 0x8f7a42, 0x627f45],
  [0x5f7a45, 0x6a8249, 0x58723f, 0x748b4f, 0x66804a, 0x617a46],
  [0x8a9b6c, 0x7f9264, 0x94a374, 0x86976a, 0x7c8f62, 0x909f70],
];
const TRUNKS = [0x6f6252, 0x5d5246, 0xd9d5c9, 0x9b6440, 0x6f6658, 0x6a5c4d, 0x5f5444, 0x6d6452];

function plantParts(x, y, z, h, kind, variant, detailed) {
  const a = x * 0.37 + z * 0.61;
  const s = Math.sin(a), c = Math.cos(a);
  const blobs = [];
  const cones = [];
  let trunk = [0.32, 0.64, 0.23];
  const crown = (dy, w, hh, ox = 0, oz = 0, shade = 1) => blobs.push([x + ox, y + dy, z + oz, w, hh, w * 0.9, a + blobs.length, shade]);
  switch (kind) {
    case 1: { // spruce: dark tiers almost to the ground
      const w = h * 0.36;
      trunk = [0.14, 0.28, 0.2];
      for (let i = 0; i < 4; i++) cones.push([x, y + h * (0.3 + i * 0.17), z, w * (1 - i * 0.23), h * 0.38, a + i, 0.9 + i * 0.07]);
      break;
    }
    case 2: { // birch: tall white trunk, light airy crown
      trunk = [0.42, 0.84, 0.15];
      if (!detailed) {
        crown(h * 0.62, h * 0.34, h * 0.62);
        crown(h * 0.86, h * 0.2, h * 0.26, -c * h * 0.05, s * h * 0.05, 1.12);
        break;
      }
      // A loose column of small clumps reads as a birch's open, drooping crown.
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const r = h * (0.05 + 0.08 * Math.sin(t * Math.PI));
        const turn = a + i * 2.4;
        crown(h * (0.40 + t * 0.50), h * (0.22 - t * 0.09), h * (0.34 - t * 0.08), Math.sin(turn) * r, Math.cos(turn) * r,
          0.92 + t * 0.16);
      }
      break;
    }
    case 3: { // pine: bare orange trunk, flat crown on top
      trunk = [0.42, 0.84, 0.26];
      crown(h * 0.86, h * 0.40, h * 0.22);
      crown(h * 0.74, h * 0.28, h * 0.16, s * h * 0.12, c * h * 0.1, 0.93);
      crown(h * 0.95, h * 0.22, h * 0.12, -s * h * 0.06, -c * h * 0.07, 1.08);
      break;
    }
    case 4: { // poplar: narrow column
      trunk = [0.16, 0.32, 0.26];
      crown(h * 0.6, h * 0.31, h * 0.80);
      crown(h * 0.8, h * 0.21, h * 0.42, s * h * 0.05, c * h * 0.05, 1.1);
      break;
    }
    case 5: { // rowan, apple: short trunk, round low crown
      trunk = [0.22, 0.44, 0.22];
      crown(h * 0.6, h * 0.56, h * 0.66);
      crown(h * 0.76, h * 0.38, h * 0.38, s * h * 0.12, c * h * 0.1, 1.1);
      crown(h * 0.48, h * 0.36, h * 0.3, -s * h * 0.14, -c * h * 0.12, 0.95);
      break;
    }
    case 6: { // shrub: clumps at the ground, no trunk
      trunk = null;
      // The low-detail icosahedron reaches only 0.425 of its scale
      // below the centre. Sink the base of every clump into the verge.
      crown(h * 0.38, h * 0.95, h * 0.95);
      crown(h * 0.25, h * 0.70, h * 0.70, s * h * 0.38, c * h * 0.34, 1.08);
      if (variant % 2) crown(h * 0.22, h * 0.58, h * 0.6, -c * h * 0.36, s * h * 0.32, 0.94);
      break;
    }
    case 7: { // willow: thick short trunk, wide grey-green crown
      trunk = [0.2, 0.42, 0.34];
      crown(h * 0.58, h * 0.95, h * 0.58);
      crown(h * 0.50, h * 0.62, h * 0.42, s * h * 0.30, c * h * 0.26, 1.06);
      crown(h * 0.74, h * 0.55, h * 0.36, -c * h * 0.22, s * h * 0.24, 1.1);
      break;
    }
    default: { // broadleaf: two or three lobes
      trunk = [0.25, 0.5, 0.24];
      crown(h * 0.58, h * 0.62, h * 0.70);
      crown(h * 0.80, h * 0.42, h * 0.40, s * h * 0.1, c * h * 0.08, 1.12);
      crown(h * 0.46, h * 0.40, h * 0.34, -c * h * 0.2, s * h * 0.17, 0.94);
    }
  }
  return { blobs, cones, trunk: trunk && [x, y + trunk[0] * h, z, h * trunk[2], h * trunk[1], h * trunk[2], a] };
}

function foliagePatch(data, ground, group, geometry, detailed, far, closeForest=false) {
  if(detailed)data=newtownFoliage(data,ground,group,PLANT_COLORS,TRUNKS,closeForest);
  if(!data.length)return;
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  if (far) {
    // One crown per tree at long range. No trunk or branch instances.
    const mesh = new THREE.InstancedMesh(geometry.broadLow, geometry.material, data.length);
    let n=0;
    for (const [x,z,h,kind,v,base] of data) {
      if (h<2.4) continue;
      const k=Number(kind), w=h*(k===1 ? .36 : k===2 ? .39 : .57);
      dummy.position.set(x,(base??ground.heightAt(x,z))+h*(k===6 ? .38 : .6),z);
      if (k===6) dummy.scale.set(h*.95,h*.95,h*.86);
      else dummy.scale.set(w,h*.82,w);
      dummy.updateMatrix();
      mesh.setMatrixAt(n,dummy.matrix);
      mesh.setColorAt(n++,tint.setHex(PLANT_COLORS[k][v%6]));
    }
    mesh.count=n;
    if (n) group.add(mesh);
    return;
  }
  const parts = data.map(([x, z, h, kind, variant, base]) => {
    const k = kind === true ? 1 : kind === false ? 0 : kind;
    return { k, variant, ...plantParts(x, base??ground.heightAt(x, z), z, h, k, variant, detailed) };
  });
  const trunkCount = parts.filter(p => p.trunk).length;
  const trunks = new THREE.InstancedMesh(geometry.bark, geometry.material, Math.max(1, trunkCount));
  const blobs = new THREE.InstancedMesh(detailed ? geometry.broad : geometry.broadLow, geometry.material,
    Math.max(1, parts.reduce((n, p) => n + p.blobs.length, 0)));
  const cones = new THREE.InstancedMesh(detailed ? geometry.needle : geometry.needleLow, geometry.material,
    Math.max(1, parts.reduce((n, p) => n + p.cones.length, 0)));
  let t = 0, b = 0, c = 0;
  function put(mesh, index, [x, y, z, w, h, d, angle], color) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    mesh.setColorAt(index, color);
  }
  for (const p of parts) {
    const base = PLANT_COLORS[p.k][p.variant % 6];
    if (p.trunk) put(trunks, t++, p.trunk, tint.setHex(TRUNKS[p.k]));
    for (const blob of p.blobs) put(blobs, b++, blob, tint.setHex(base).multiplyScalar(blob[7]));
    for (const [x, y, z, w, h, angle, shade] of p.cones) put(cones, c++, [x, y, z, w, h, w, angle], tint.setHex(base).multiplyScalar(shade));
  }
  trunks.count = t; blobs.count = b; cones.count = c;
  for (const mesh of [trunks, blobs, cones]) {
    if (!mesh.count) continue;
    mesh.castShadow = detailed;
    mesh.receiveShadow = detailed;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
}

function foliageGeometry(season) {
  return {
    broad: new THREE.IcosahedronGeometry(0.5, 1),
    broadLow: new THREE.IcosahedronGeometry(0.5, 0),
    needle: new THREE.ConeGeometry(0.5, 1, 8),
    needleLow: new THREE.ConeGeometry(0.5, 1, 5),
    bark: new THREE.CylinderGeometry(0.04, 0.085, 1, 5),
    material: season.shade(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),true),
  };
}

function foliage(data, ground, scene, gardenTrees, nearGarden, season) {
  const geometry=foliageGeometry(season);
  // Outside the local view reuse the standard distant crowns.
  if(gardenTrees.length) {
    const farGarden=new THREE.Group();
    foliagePatch(gardenTrees,ground,farGarden,geometry,false,false);
    farGarden.name='Сады ЧМЗ-1 вдали';
    scene.add(farGarden);
    nearGarden.farTrees=farGarden;
  }
  // Trees are already grouped at build time. Only unpack nearby cells.
  // The crown of Station Hill is further than the default foliage cut-off
  // from much of New Town. Keep these few groves on the skyline.
  const sections = data.map(([x,z,encoded])=>({x,z,encoded,
    horizon:x>1680&&x<3020&&z>-770&&z<685?3840:2800}));
  const axis=(start,index)=>({origin:start+canopyGrid.step*index,index});
  const low=shortCanopy.map(([i,j,encoded])=>{
    const a=axis(canopyGrid.x,i),b=axis(canopyGrid.z,j);
    return {a,b,x:a.origin+93,z:b.origin+93,encoded:newPlots.young[`${i},${j}`]??westBorder.young[`${i},${j}`]??localGround.young[`${i},${j}`]??encoded,lod:0};
  });
  return (x,z,y) => {
    const walk=y-ground.heightAt(x,z)<96&&!(season.snow.value>.5&&Math.hypot(x+1770,z+7040)<1700);
    const above=y-ground.heightAt(x,z);
    for(const tile of low){
      const d=(x-tile.x)**2+(z-tile.z)**2+above**2;
      const lod=d<315**2?1:d<515**2?2:d<760**2?3:0;
      // At eye level the added stems need the same branches as the
      // surrounding original trees. Limit detailed meshes to the central 58 m.
      const close=above<54&&d<212**2;
      const fx=close?Math.round(x/32)*32:0,fz=close?Math.round(z/32)*32:0;
      if(lod===tile.lod&&(!lod||tile.close===close&&tile.fx===fx&&tile.fz===fz))continue;
      tile.lod=lod;tile.close=close;tile.fx=fx;tile.fz=fz;
      if(tile.layer){
        scene.remove(tile.layer);
        for(const mesh of tile.layer.children)mesh.dispose();
        tile.layer=null;
      }
      if(!lod)continue;
      const group=tile.layer=new THREE.Group();
      const rows=lowCrowns(tile.a,tile.b,tile.encoded,lod===1?1:lod===2?.63:.27);
      group.name='Молодой сомкнутый лес';
      if(close){
        const outer=[],inner=[];
        for(const p of rows)((p[0]-fx)**2+(p[1]-fz)**2<58**2?inner:outer).push(p);
        foliagePatch(inner,ground,group,geometry,true,false,true);
        foliagePatch(outer,ground,group,geometry,false,false);
      }else foliagePatch(rows,ground,group,geometry,false,lod>1);
      scene.add(group);
    }
    for (const cell of sections) {
      const d2=(x-cell.x)**2+(z-cell.z)**2;
      // Release instance matrices from districts left behind on long flights.
      if(cell.close || cell.near || cell.mid || cell.far) for(const level of ['close','near','mid','far']) {
        if(!cell[level] || d2 < (level==='close'?322:level==='near'?900:level==='mid'?1900:cell.horizon+600)**2) continue;
        scene.remove(cell[level]);
        for(const mesh of cell[level].children) mesh.dispose();
        cell[level]=null;
        if(cell.active===level)cell.active=null;
      }
      const level=walk&&cell.encoded[0]===':'&&d2<158**2 ? 'close' : d2<410**2 ? 'near' : d2<1200**2 ? 'mid' : d2<cell.horizon**2 ? 'far' : null;
      if (level===cell.active) continue;
      if (cell.active) cell[cell.active].visible=false;
      cell.active=level;
      if (!level) continue;
      if (!cell[level]) {
        const trees=readTrees(cell.x,cell.z,cell.encoded);
        const group=cell[level]=new THREE.Group();
        foliagePatch(trees,ground,group,geometry,level==='near'||level==='close',level==='far',level==='close');
        scene.add(group);
      }
      cell[level].visible=true;
    }
  };
}

// Build-time only. Keep the road extensions in the packed map too, in their
// original order, as crossing data refers to roads by index.
export function prepareCity(data,{survey=true,corner,edges}={}) {
  // Обе ветви у остановки продолжают Французскую до Трудовой.
  for(const road of data.roads){
    const [kind,,name,,,xy]=road;
    if(name||kind!=='avenue'||!xy.length)continue;
    const ends=(x,z,u,v)=>xy[0]===x&&xy[1]===z&&xy.at(-2)===u&&xy.at(-1)===v;
    if(ends(505.5,195.3,632.8,112.7)||ends(632.8,112.7,505.5,195.3))road[2]='Французская улица';
  }
  prepareEast(data);
  fitDriveways(data);
  newtownStreetLayout(data);
  // Use the same entrances for street labels, driveway clearances and the model.
  const lane=data.roads.find(r=>r[5][0]===430.5&&r[5][1]===1906.5);
  if(lane)lane[5]=yunostiGarageLane.slice();
  const turningHouse=data.buildings.find(row=>String(row[3])===cornerId);
  if(turningHouse)turningHouse[2]=[cornerWall.flat()];
  const post=data.streetLamps.find(([x,z])=>x===784.34&&z===2550.61);
  if(post)post.splice(0,2,779.5,2546.25);
  southAxis(data.roads);
  foxTraktAccess(data.roads);
  prepareTakman(data,inside,distanceToEdge,pairs);
  // Одноэтажные гаражные ряды по границе ЧМЗ-1. В общей выгрузке
  // им приписывалась средняя высота промышленных корпусов.
  for(const b of data.buildings)if(['229889238','229889247','229889249'].includes(String(b[3]))&&b[0]==='works')b[1]=3.07;
  // Popova 26 was attributed to the adjacent narrow outbuilding. Keep that
  // structure in its original footprint without a duplicate residential card.
  const outbuilding=data.buildings.find(b=>String(b[3])==='232717036');
  if(outbuilding) outbuilding[3]='232717036-shed';
  // Align the attached shed's common wall to the approved wing of Lenina 33A.
  const extension=data.buildings.find(b=>String(b[3])==='230572776');
  if(extension) {
    const wing=reviewedHouses.find(h=>h.id==='230572773').wings.find(w=>w.key==='230572773-1');
    extension[2][0]=[...wing.outline[2],293.6,-1101.5,288.7,-1105.4,...wing.outline[3]];
  }
  // Trim the two endpoints of the abutting shed to the approved cinema wing.
  const cinemaShed=data.buildings.find(b=>String(b[3])==='230572780');
  if(cinemaShed) cinemaShed[2][0].splice(4,4,302.2758,-1094.4794,298.6292,-1089.9472);
  // На плане, в проверке прохода и на дальней модели те же стены,
  // что у трёх построек во дворе Космонавтов, 10.
  for(const building of data.buildings){
    const site=kosm10Shops[building[3]];
    if(!site)continue;
    const [x,z,angle,width,depth]=site,c=Math.cos(angle),s=Math.sin(angle);
    building[2]=[[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>
      [x+(i*width*c+j*depth*s)/2,z+(j*depth*c-i*width*s)/2])];
  }
  fitSlagSpur(data.roads);
  for (const points of [lyamino.railExtension, ...lyamino.extraRails]) {
    data.roads.push(['rail', 2.5, '', false, false, points.flat(), false, 0.03]);
  }
  for (const { width, points } of lyamino.roads) data.roads.push(['path', width, '', false, false, points.flat(), true]);
  for (const site of Object.values(lyaminoSouth)) {
    for (const { width, points, kind = 'street' } of site.roads) data.roads.push([kind, width, '', false, false, points.flat(), true]);
  }
  for (const { haul:{ width, points } } of Object.values(quarryRoutes)) {
    data.roads.push(['path', width, '', false, false, points.flat(), true]);
  }
  data.roads.push(['rail', 2.5, '', false, false, quarryRoutes.kamges.rail.flat(), false, 0.03]);
  prepareOldStreets(data);
  cityGertsenPrepare(data);
  cityRozaPrepare(data);
  cityChangePrepare(data);
  cityKalininaPrepare(data);
  cityOrchardPrepare(data);
  cityKirovaPrepare(data);
  cityFrontagePrepare(data);
  cityBackwaterPrepare(data);
  citySouthendPrepare(data);
  cityAllotmentsPrepare(data);
  cityRenewPrepare(data);
  citySideyardsPrepare(data);
  cityMetrostroyPrepare(data);
  cityTimberyardPrepare(data);
  cityOutskirtsPrepare(data);
  cityBalashovaPrepare(data);
  cityShorePrepare(data);
  cityOaksPrepare(data);
  cityPairsPrepare(data);
  cityCornerPrepare(data);
  cityGrassPrepare(data);
  cityRebuildPrepare(data);
  cityUralPrepare(data);
  citySunPrepare(data);
  cityWestwoodPrepare(data);
  cityWoodenPrepare(data);
  cityFriezePrepare(data);
  cityRiversidePrepare(data);
  cityPipelinePrepare(data);
  cityValeriaPrepare(data);
  cityErmakaPrepare(data);
  cityBeregPrepare(data);
  cityLostPrepare(data);
  cityMusaPrepare(data);
  cityCarvingPrepare(data);
  cityCottagesPrepare(data);
  cityLyamwoodPrepare(data);
  cityLyamhomesPrepare(data);
  cityKamdomPrepare(data);
  cityShibanPrepare(data);
  cityCampPrepare(data);
  cityTwinsPrepare(data);
  cityTradingPrepare(data);
  cityMillPrepare(data);
  cityKamaPrepare(data);
  cityFarmsPrepare(data);
  citySouthPrepare(data);
  cityIndigoPrepare(data);
  cityKirshopsPrepare(data);
  cityStationsPrepare(data);
  cityBoxesPrepare(data);
  cityClinicPrepare(data);
  cityCulturePrepare(data);
  cityFlatsPrepare(data);
  cityTemplesPrepare(data);
  data.fences=data.fences.filter(keepKdcFence);
  foxBaseSite(data);
  data.fences?.forEach(fitFoxShopFence);
  const market=data.buildings.find(b=>String(b[3])==="231552026");
  if(market)market[2]=[foxMarketRing.flat()];
  prepareOldRail(data);
  prepareCityStreets(data);
  prepareLowrise(data);
  if(survey)applySurvey(data);
  // The village survey references the original paving by triangle offset.
  // Material splits along garden lanes must be applied to the revised tiles.
  prepareAllotments(data);
  corner?.join(data);
  edges?.join(data);
  prepareValley(data);
  prepareCemeteries(data);
  const ground=groundData(data.terrain,data);
  const clearings = [clearGarden,earthworksLayout.quarry.yard, ...earthworksLayout.quarry.westHalls.map(h=>h.ring), earthworksLayout.quarry.tankRing, earthworksLayout.quarry.westYard, ...powerYardBoundaries, ...(plantSiteLayout.clearings ?? []),
    ...waterWorksClearings, ...breadClearings, ...distributionPads,
    ...greenhouseClearings, ...worksClearings, ...civicClearings, ...ogonekClearings, ...museumClearings, ...skalnyMineClearings, ...yunostiEastClearings, ...yunostiClearings, ...foxStreetClearings,
    ...(data.treeClearings ?? [])].map(ring => ({
    ring,
    box: [Math.min(...ring.map(p => p[0])), Math.min(...ring.map(p => p[1])),
      Math.max(...ring.map(p => p[0])), Math.max(...ring.map(p => p[1]))],
  }));
  const quarryRail = quarryRoutes.kamges.rail, railClearance = 7, railCellSize = 90;
  const buildingTreeCuts = boxGrid(128);
  // Посадки районов подмешиваются позже основного леса. Используем
  // те же просветы у входов и веранд, сохраняя деревья самого учреждения.
  const schoolCuts=boxGrid(128);
  for(const site of municipalSites){
    if(site.category!=='Школы'&&site.category!=='Детские сады')continue;
    for(const ring of site.clearings??[])schoolCuts.insert([ring]);
    for(const b of site.buildings)schoolCuts.insert([b.outline]);
  }
  const keepPlanting=([x,z])=>!schoolCuts.near(x,z).some(rings=>inArea(x,z,rings));
  buildingTreeCuts.insert([kosm10Yard]);
  for (const ring of municipalClearings) buildingTreeCuts.insert([ring]);
  for (const house of reviewedHouses) {
    for (const wing of house.wings) buildingTreeCuts.insert([wing.outline]);
    if (house.id==='230167148') {
      const ring=house.wings[0].outline;
      buildingTreeCuts.insert([[ring[1],ring[2],ring[3],ring[4]]]);
    }
  }
  const railNorth = Math.min(...quarryRail.map(([,z]) => z)) - railClearance;
  const railSouth = Math.max(...quarryRail.map(([,z]) => z)) + railClearance;
  const railCells = new Map();
  for (let i = 1; i < quarryRail.length; i++) {
    const a = quarryRail[i - 1], b = quarryRail[i];
    const from = Math.floor((Math.min(a[0], b[0]) - railClearance) / railCellSize);
    const to = Math.floor((Math.max(a[0], b[0]) + railClearance) / railCellSize);
    for (let cell = from; cell <= to; cell++) {
      if (!railCells.has(cell)) railCells.set(cell, []);
      railCells.get(cell).push([a, b]);
    }
  }
  const trees = [...peninsulaTrees(data, ground), ...frontTrees].filter(([x, z]) => !skalnyClearsTree(x, z, inside)
    && !(x>835&&x<962&&z>3339&&z<3496 || x>757&&x<=835&&z>3349&&z<3410 || x>957&&x<1007&&z>3425&&z<3465 ||
      x>832&&x<875&&z>3597&&z<3639)
    && !buildingTreeCuts.near(x,z).some(rings => inArea(x,z,rings))
    && !clearings.some(({ ring, box }) =>
    x >= box[0] && x <= box[2] && z >= box[1] && z <= box[3] && inside(x, z, ring))
    && !(z >= railNorth && z <= railSouth && railCells.get(Math.floor(x / railCellSize))?.some(([a, b]) =>
      distanceToEdge(x, z, a, b)[0] < railClearance))).concat(civicTrees, oldInnerTrees, skalnyMineTrees, skalnyTrees, foxWorksTrees, municipalTrees, foxStreetTrees, foxBankTrees);
  // The procedural canopy covered the mural and shop entrances. Restrict
  // adjustments to the strips directly in front of the photographed elevations.
  const houseFronts = {
    '230723033': [[0,14,6]], '224329020': [[3,14,6]], '224884408': [[0,12,6],[1,14,6],[2,14,6]],
    '230723018': [[5,13,5],[9,15,6]], '230723030': [[3,15,5]], '230729779': [[1,18,6]],
    '224479949': [[1,15,6]], '224479950': [[1,15,6]], '224365070': [[1,12,6]],
    '224329022': [[1,14,5]], '224329017': [[2,13,6]], '224365065': [[1,12,6]],
    '224479955': [[3,17,6]], '224884404': [[1,11,4]],

    '230740744': [[3,16,6],[1,11,7]], '230740771': [[3,21,6],[1,11,6]],
    '230740739': [[3,12,6],[1,13,6]], '230740703': [[3,11,7],[1,12,6]],
    '230740721': [[1,15,5]], '481337700': [[2,24,5]], '224329016': [[0,13,6]],
    '230740764': [[2,12,3]], '230740778': [[2,15,2]], '230740763': [[2,13,3]],
    '318785363': [[0,12,8],[2,10,8]],
    '224329026': [[4,22,7],[5,22,8],[3,16,10]], '224328996': [[3,23,2],[2,15,9]],
    '224329000': [[0,12,3],[3,14,4]], '224329006': [[2,21,9]],
    '224329013': [[2,22,8]], '224329010': [[4,30,2],[5,21,6]],
    '232717036': [[0,12,3],[2,12,3],[4,12,3]],
    '224329007': [[0,26,1.7],[1,23,4]], '224329014': [[1,16,6]]
  };
  const fronts=reviewedHouses.flatMap(h=>h.wings.flatMap(({key,outline})=>
    (houseFronts[key]||[]).map(([i,width,limit])=>[outline[i],outline[(i+1)%outline.length],width,limit])));
  // Apply works-only planting at bake time. Leave the city and trees beyond
  // the fence unchanged, without repeating spatial queries on each page load.
  const works = plantSiteLayout.vegetation;
  const cuts = new Set((works?.remove ?? []).map(([x,z]) => x + ',' + z));
  const streetTrees=trees.filter(([x,z]) =>
    x < -1250 || x > 580 || z < -990 || z > 531 || !cuts.has(x + ',' + z)
  ).concat(works?.plant ?? []).map(tree=>{
    const [x,z,h,kind,variant]=tree;
    // The two generated crowns on the paved entrance aprons of the church.
    if(x===240.1 && z===1482.1)return [231.8,1486.3,10.8,2,variant];
    if(x===266.9 && z===1458.3)return [277.3,1452.5,8.8,0,variant];
    const popova = x>-205 && x<-165 && z>-2210 && z<-2150;
    if (!popova && (x < -1100 || x > 530 || z < 1250 || z > 2750)) return tree;
    let height=h;
    for (const [a,b,width,limit] of fronts) {
      if (distanceToEdge(x,z,a,b)[0]<width) height=Math.min(height,limit*(.8+.04*variant));
    }
    return height===h ? tree : [x,z,height,height<3?6:kind,variant];
  });
  const cells = new Map(), size=168;
  // The stand just beyond the neighbouring lots uses the same tree records
  // for both levels of detail. Keep it separate from the larger city batches.
  data.gardenTrees=[];
  const verge=transmissionVerge();
  const woodland=eastVegetation(data,inside,distanceToEdge);
  const additions=vergeTrees().concat(northTrees,southYardTrees,yunostiTurnTrees,yunostiEastTrees,collegeTrees,approachPlants).filter(keepPlanting);
  const eastern=eastPlantings(kdcTrees(streetTrees,inside),distanceToEdge,keepPlanting);
  for (const original of southTrees(stationTrees(eastern),inside,distanceToEdge).concat(additions)) {
    const tree=verge(original);
    if(!tree)continue;
    if(onBlueRoof(tree[0],tree[1]))continue;
    if(!keepFoxShopTree(tree[0],tree[1])||!keepRouteTree(tree[0],tree[1]))continue;
    const [x,z]=tree;
    if(!woodland.free(x,z))continue;
    if(x>-1460 && x<1850 && z>1200 && z<3520 &&
       (!northKeepTree(x,z) || !keepSouthYardTree(x,z) || !keepLowriseTree(x,z) ||
        !newtownStreetTree(x,z) || !keepStopTree(x,z) || !keepParkingTree(x,z) ||
        !keepYunostiEkoilTree(x,z) || !keepYunostiTurnTree(x,z)))continue;
    if(!keepYardTree(tree[0],tree[1])||!keepGarageTree(tree[0],tree[1])||!keepOldRowTree(tree[0],tree[1])||!cityRozaKeepTree(tree[0],tree[1])||!cityKirovaKeepTree(tree[0],tree[1])||!citySideyardsKeepTree(tree[0],tree[1])||!cityMetrostroyKeepTree(tree[0],tree[1])||!cityOaksKeepTree(tree[0],tree[1])||!cityGrassKeepTree(tree[0],tree[1])||!cityRebuildKeepTree(tree[0],tree[1])||!cityUralKeepTree(tree[0],tree[1])||!cityWoodenKeepTree(tree[0],tree[1])||!cityFriezeKeepTree(tree[0],tree[1])||!cityPipelineKeepTree(tree[0],tree[1])||!cityLostKeepTree(tree[0],tree[1])||!cityCarvingKeepTree(tree[0],tree[1])||!cityCottagesKeepTree(tree[0],tree[1])||!cityLyamwoodKeepTree(tree[0],tree[1])||!cityLyamhomesKeepTree(tree[0],tree[1])||!cityShibanKeepTree(tree[0],tree[1])||!cityKamaKeepTree(tree[0],tree[1])||!citySouthKeepTree(tree[0],tree[1])||!cityBoxesKeepTree(tree[0],tree[1])||!cityCultureKeepTree(tree[0],tree[1])||!keepZavodskayaTree(tree[0],tree[1])||!keepOldInnerTree(tree[0],tree[1]))continue;
    if(tree[2]>4 && (tree[0]-gardenOrigin[0])**2+(tree[1]-gardenOrigin[1])**2<=156**2){
      data.gardenTrees.push(tree);
      continue;
    }
    putTree(tree);
  }
  woodland.plant(putTree,verge);
  if(survey)surveyTrees(cells,putTree);
  corner?.trees(cells,putTree);
  edges?.clear(cells);
  const fenceKeys=new Set(avenue.fences.map(row=>row.join(',')));
  const lightKeys=new Set(avenue.lights.map(([x,z])=>x+','+z));
  data.fences=oldGardenAccess(data.fences).filter(row=>!fenceKeys.has(row[3].join(',')));
  const moved=new Map(townWalk.lights.map(([x,z,u,v])=>[x+','+z,[u,v]]));
  data.streetLamps=data.streetLamps.filter(([x,z])=>!lightKeys.has(x+','+z)).map(row=>{
    const p=moved.get(row[0]+','+row[1]);
    return p?[...p,...row.slice(2)]:row;
  });
  oldPlanting(cells,putTree);
  busClearance(cells);
  clearMastFeet(cells);
  function putTree(tree) {
    const i=Math.floor(tree[0]/size), j=Math.floor(tree[1]/size), key=i+':'+j;
    if (!cells.has(key)) cells.set(key,[(i+.5)*size,(j+.5)*size,[]]);
    cells.get(key)[2].push(tree);
  }
  data.treeCells=Array.from(cells.values(),([x,z,trees])=>[x,z,JSON.stringify(trees)]);
  delete data.trees;
}

// Yard fences (tools/prepare.py fence_lines): 0 profiled sheet, 1 boards, 2 masonry, 3 picket.
const FENCE_PAINT = [
  [0x7b3b2f, 0x3f6a4b, 0x3d5c7c, 0x8b5a3c, 0x6f706b, 0x9a4a35],
  [0x857760, 0x6e5a45, 0x9a8b72, 0x5f5546, 0x7a6a55, 0x8f8270],
  [0xb8ae9c, 0x9a5f4f, 0xa9a397, 0x8d8a80, 0xb39a82, 0xa48f78],
  [0x5f8a5a, 0x5f7fa0, 0x8e8a7a, 0xc9c2a8, 0x6b8f6a, 0x9a8b72],
];

export function fenceTile(records, ground, material) {
  const batch = new Triangles();
  const paint = new THREE.Color();
  const dark = new THREE.Color();
  const post = new THREE.Color(0x4d4a44);
  for (const [style, height, tone, flat, finish] of records) {
    if(finish)paint.set(finish);
    else paint.setHex(FENCE_PAINT[style][tone % 6]);
    dark.copy(paint).multiplyScalar(style === 0 ? 0.78 : 0.62);
    const points = pairs(flat);
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i];
      const length = Math.hypot(bx - ax, bz - az);
      if (length < 0.05) continue;
      const dx = (bx - ax) / length, dz = (bz - az) / length;
      const nx = dz * (style === 2 ? 0.12 : 0.02), nz = -dx * (style === 2 ? 0.12 : 0.02);
      const pieces = Math.max(1, Math.ceil(length / 2.5));
      for (let k = 0; k < pieces; k++) {
        const u0 = length * k / pieces, u1 = length * (k + 1) / pieces;
        const x0 = ax + dx * u0, z0 = az + dz * u0, x1 = ax + dx * u1, z1 = az + dz * u1;
        const g0 = ground.heightAt(x0, z0) - 0.08, g1 = ground.heightAt(x1, z1) - 0.08;
        const lift = style === 3 ? 0.12 : 0.04;
        // Both faces of the panel, then a cap; masonry gets thickness.
        batch.quad([x0 + nx, g0, z0 + nz], [x1 + nx, g1, z1 + nz], [x1 + nx, g1 + height, z1 + nz], [x0 + nx, g0 + height, z0 + nz], paint);
        batch.quad([x1 - nx, g1, z1 - nz], [x0 - nx, g0, z0 - nz], [x0 - nx, g0 + height, z0 - nz], [x1 - nx, g1 + height, z1 - nz], paint);
        if (style === 2) {
          batch.quad([x0 - nx * 1.4, g0 + height, z0 - nz * 1.4], [x1 - nx * 1.4, g1 + height, z1 - nz * 1.4],
            [x1 + nx * 1.4, g1 + height + 0.08, z1 + nz * 1.4], [x0 + nx * 1.4, g0 + height + 0.08, z0 + nz * 1.4], dark);
          continue;
        }
        // Vertical ribs (sheet) or board gaps, drawn just proud of the street-side face.
        const spacing = style === 0 ? 0.42 : style === 1 ? 0.16 : 0.14;
        const width = style === 0 ? 0.11 : 0.025;
        const off = style === 3 ? 0 : 0.012;
        for (let u = spacing / 2; u < u1 - u0; u += spacing) {
          const t = u / (u1 - u0);
          const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t, g = g0 + (g1 - g0) * t;
          for (const side of [1, -1]) {
            const ox = nx * side * (1 + off / 0.02), oz = nz * side * (1 + off / 0.02);
            batch.quad([px - dx * width + ox, g + lift, pz - dz * width + oz], [px + dx * width + ox, g + lift, pz + dz * width + oz],
              [px + dx * width + ox, g + height - 0.02, pz + dz * width + oz], [px - dx * width + ox, g + height - 0.02, pz - dz * width + oz], dark);
          }
        }
        // Post at the start of each panel.
        const pw = 0.05;
        batch.quad([x0 - pw, g0, z0 - pw], [x0 + pw, g0, z0 - pw], [x0 + pw, g0 + height + 0.06, z0 - pw], [x0 - pw, g0 + height + 0.06, z0 - pw], post);
        batch.quad([x0 + pw, g0, z0 + pw], [x0 - pw, g0, z0 + pw], [x0 - pw, g0 + height + 0.06, z0 + pw], [x0 + pw, g0 + height + 0.06, z0 + pw], post);
        batch.quad([x0 - pw, g0, z0 + pw], [x0 - pw, g0, z0 - pw], [x0 - pw, g0 + height + 0.06, z0 - pw], [x0 - pw, g0 + height + 0.06, z0 + pw], post);
        batch.quad([x0 + pw, g0, z0 - pw], [x0 + pw, g0, z0 + pw], [x0 + pw, g0 + height + 0.06, z0 + pw], [x0 + pw, g0 + height + 0.06, z0 - pw], post);
      }
    }
  }
  const mesh = batch.mesh(material);
  mesh.castShadow = true;
  return mesh;
}

function fencesMesh(data, ground, scene) {
  const tiles = new Map(), size = 272;
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const record of data ?? []) {
    const points = record[3], x = points[0], z = points[1];
    const i = Math.floor(x / size), j = Math.floor(z / size), key = `${i}:${j}`;
    if (!tiles.has(key)) tiles.set(key, { x: (i + 0.5) * size, z: (j + 0.5) * size, records: [] });
    tiles.get(key).records.push(record);
  }
  return (x, z, altitude) => {
    const range = 920 + Math.min(550, Math.max(0, altitude) * 0.59);
    for (const tile of tiles.values()) {
      const d2 = (x - tile.x) ** 2 + (z - tile.z) ** 2;
      const visible = d2 < range ** 2;
      if (visible && !tile.mesh) {
        tile.mesh = fenceTile(tile.records, ground, material);
        scene.add(tile.mesh);
      }
      if (!tile.mesh) continue;
      tile.mesh.visible = visible;
      if (d2 > (range + 360) ** 2) {
        scene.remove(tile.mesh);
        tile.mesh.geometry.dispose();
        tile.mesh = null;
      }
    }
  };
}

export async function createWorld(canvas, data, progress) {
  await progress('Подготовка карты', 7);
  startSurvey(data);
  const treesReady=seedWest(data.treeCells);
  const renderer = cityRenderer(canvas);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(fogColor, 0.00045);
  const camera = new THREE.PerspectiveCamera(64, 1, 0.14, 4550);
  camera.rotation.order = 'YXZ';
  await progress('Рельеф и берега', 12);
  const ground = groundData(data.terrain,data);
  ground.colors = ogonekTerrainColors(data.terrain, waterWorksTerrainColors(data.terrain,
    tintGreenhouses(data.terrain, tintPeninsula(data.terrain, decode(data.terrain.color)))));
  gardenColours(data.terrain,ground.colors);
  const skyDome = sky();
  scene.add(skyDome);
  scene.add(new THREE.HemisphereLight(0xe2eeff, 0xb0a185, 2.28));
  const sun = new THREE.DirectionalLight(0xffe0b4, 2.34);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -105, right: 105, top: 105, bottom: -105, near: 12, far: 410 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00018;
  sun.shadow.normalBias = 0.27;
  sun.shadow.radius = 1.2;
  scene.add(sun, sun.target);
  cutTurntable(ground);
  // paving is referenced by index (plant_site.json omitCityPaving): blank the terrace tiles, never remove them
  await progress('Склоны и дворы', 22);
  data.paving = data.paving?.map(tile => (keepGreenhousePaving(tile) ? tile : tile.map((v, i) => (i === 2 ? '' : v))));
  const crossings = prepareCrossings(data, ground, scene);
  tintSkalnyMine(data.terrain, crossings.terrain, decode, distanceToEdge);
  tintEast(crossings.terrain);
  await joinTerrain(data,ground,crossings.terrain,gridHeight);
  const season=mountainSeason();
  scene.add(terrainMesh(data.terrain, crossings.terrain,season));
  if(!globalThis.bakeMode&&data.woodline)scene.add(horizonBelt(data.woodline));
  const waterBodies = data.water.map((flat,i) => {
    const rings = flat.map(pairs);
    const level = municipalPond?.index === i ? municipalPond.level : data.waterLevels?.[i] ?? data.waterLevel;
    return [rings,level];
  }).filter(([rings]) => keepWaterWorksWater(rings));
  waterBodies.push(...waterWorksWater.map(rings => [rings, data.waterLevel]));
  const waterRings = waterBodies.map(([rings]) => {
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for (const [x,z] of rings[0]) { l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z); }
    return {l,t,r,b,rings};
  });
  const water = waterMesh(waterBodies);
  scene.add(water);
  const buildings = data.buildings.filter(([, , , id]) => {
    const key = String(id);
    // Western entrance to mill 370 was open in 2008–2016. The small shed appears later.
    return key !== '1030563239' && key !== '400590239' && !replacedWorks.has(key) && !peninsulaBuildingIds.has(key) && !earthworkBuildingIds.has(key)
      && !southBuildingReplacements.has(key) && !passengerIds.has(key) && !stationBuildingIds.has(key) && !waterWorksBuildingIds.has(key)
      && !breadBuildingIds.has(key)
      && !greenhouseBuildingIds.has(key)
      && !kdcReplacements.has(key) && !civicReplacements.has(key) && !reviewedBuildingIds.has(key) && !siteKeys[key]
      && !municipalBuildingIds.has(key)
      && !ogonekBuildingIds.has(key) && !museumBuildingIds.has(key) && !skalnyMineBuildingIds.has(key)
      && !skalnyReplacements.has(key) && !yunostiBuildingIds.has(key);
  });
  const standingHalls = selectPlantHalls(buildings, data.plant?.ground?.polygon, { pairs, inside, distanceToEdge });
  frontProfiles(data.architecture);
  // Мира, 11. The surveyed rooftop mast replaces the old stand-in in the yard.
  if(data.architecture['54961064'])delete data.architecture['54961064'].mast;
  const workshop=data.architecture['230569953'];
  if(workshop){
    Object.assign(workshop,{southWorkshop:true,wall:'#ccc7b7',roof:'#78766b',chimneys:0});
    workshop.faces.start={windows:[[]],sills:[1],plinth:.38,foundation:'#817c70'};
  }
  const district=kosm10District(scene,data,crossings.terrain,{Triangles,polygon},renderer.shadowMap);
  await progress('Улицы и дома', 34);
  const lamps=southLights((data.streetLamps??[]).filter(keepStreetLight));
  const collision = buildingsMesh(buildings, data.architecture, ground, scene, standingHalls, crossings.terrain, district, lamps,
    (await import('./newtown_yunosti_homes.js')).yunostiHomes);
  for(const wall of entryWalls) collision.insert([wall]);
  const updateStation = stationBuildings(data.buildings.filter(b=>!reviewedBuildingIds.has(String(b[3]))), crossings.terrain, scene, { Triangles, collision });
  await progress('Городские здания', 49);
  const works = worksMesh(ground, scene, { Triangles, collision });
  const updatePeninsula = peninsulaMesh(data, ground, scene, { Triangles, collision });
  const earthworks = earthworksMesh(ground, scene, Triangles, collision);
  const updateLyamino = lyaminoMesh(ground, scene, { Triangles, collision });
  const updateLyaminoSouth = lyaminoSouthMesh(ground, scene, { Triangles, collision });
  const waterWorks = waterWorksMesh(crossings.terrain, scene, { Triangles, collision, waterLevel: data.waterLevel,
    drape: denseLine, edges, ribbon });
  const updateBread = breadFactoryMesh(data.buildings, ground, scene, { Triangles, collision });
  const updateGreenhouses = greenhousesMesh(ground, scene, { Triangles, collision });
  const updateCivic = civicMesh(ground, scene, { Triangles, collision, polygon });
  const updateYunosti = yunostiMesh(ground, scene, { Triangles, collision, polygon, data, terrain:crossings.terrain, texture });
  yunostiEkoil(crossings.terrain,scene,{Triangles,collision,texture,data});
  yunostiTurn(crossings.terrain,scene,{Triangles,collision,data,texture,civicGround:ground});
  yunostiLights(crossings.terrain,scene,{Triangles,texture,data,collision});
  const updateMunicipal = municipalMesh(crossings.terrain, scene, { Triangles, collision, polygon });
  const valley=valleyMesh(crossings.terrain,scene,{Triangles,polygon,collision,texture});
  const updateCemeteries=cemeteries(crossings.terrain,scene,{Triangles,collision,texture});
  const updateEastYards=eastYards(crossings.terrain,scene,Triangles);
  houseYards(crossings.terrain,scene,Triangles);
  zavodskayaYards(crossings.terrain,scene,Triangles);
  southStreet(crossings.terrain,scene,Triangles,collision);
  const east=eastLandmarks(crossings.terrain,scene,{Triangles,collision,polygon});
  const updateOgonek = ogonekMesh(crossings.terrain, scene, { Triangles, collision, terrain: data.terrain });
  const museum = museumMesh(crossings.terrain, scene, { Triangles, collision, water: water.material });
  const updateSkalnyMine = skalnyMineMesh(crossings.terrain, scene, { Triangles, collision });
  const updateSkalny = skalnyTownMesh(crossings.terrain, scene, { Triangles, collision, polygon });
  plantPower(crossings.terrain, scene, Triangles);
  const updateTransmission=transmission(scene,crossings.terrain,Triangles,collision);
  const takman=createTakman(scene,crossings.terrain,Triangles,polygon,collision,season);
  await progress('Завод и вокзал', 59);
  const plant = blastFurnaceLayout(data.plant);
  meltWalls.length=0;castYards.clear();
  const updatePlant = plantMesh(plant, ground, scene, { Triangles, standingHalls, collision, roads: data.roads,
    railDeck: (points, suspension) => bridgeDeck(points, ground, data.waterLevel, suspension).heightAt });
  const workshops = createWorkshops(scene, ground, Triangles);
  const melt = makeSteelworks(scene, ground, Triangles, plant);
  const updatePlantSmoke = plantSmoke(plant, ground, scene, [skalnyMineSmoke]);
  const station=stationSquare(crossings.terrain,scene,{Triangles,collision,polygon},data.buildings);
  const updateKdc=kdcSquare(crossings.terrain,scene,{Triangles,collision,polygon},data.buildings);
  await progress('Дороги и мосты', 69);
  const forecourt=levelAccess();
  const { bridges, labels, update: updateBridges } = streetsMesh(ogonekRoads(data.roads), data.waterLevel, ground, scene, data.paving?.length,
    data.plant?.ground?.polygon, data.overpasses, data.transport,
    (x, z) => blocksPole(x,z) || collision.near(x, z).some(rings => inArea(x, z, rings)), crossings);
  for(const [,,name,,,line] of data.neMapRoads??[])if(name)labels.push({name,points:pairs(line)});
  for(const [era,features] of Object.entries(data.neEpochs??{}))
    for(const [,,name,,,line] of features.roads)if(name)labels.push({name,points:pairs(line),era});
  // Period-specific groves use existing tree species. Their instances stay in
  // the corresponding layer, including when the native geometry is exported.
  let groveGeometry;
  const grove=(group,trees)=>foliagePatch(trees,crossings.terrain,group,groveGeometry??=foliageGeometry(season),false,false);
  const updateWest=buildWest(crossings.terrain,scene,{Triangles,polygon,collision,data,texture,season,bridges,water:water.material,grove});
  const updateEast=buildEast(crossings.terrain,scene,{Triangles,polygon,collision,data,texture,season,bridges,water:water.material,grove});
  bridges.unshift(...yunostiApproach(crossings.terrain,scene,{Triangles,texture,collision}));
  bridges.push(...valley.spans,...forecourt.paths);
  bridges.push(...updateKdc.paths);
  bridges.push(...municipalBridges(crossings.terrain,updateMunicipal.matches));
  const updatePaving = pavingMeshes(crossings.paving.concat(southPaving(), hospitalPaving()), crossings.terrain, scene, { Triangles, decode, texture, grain });
  await progress('Сады и парки', 83);
  const gardenTrees=data.gardenTrees??[];
  const garden=makePlot19(scene,ground.heightAt,gardenTrees);
  // Street vegetation, lamp posts, fences and handrails must stand on
  // the same local cut/fill as the visible walks and entrances.
  const districtGround={heightAt:(x,z)=>x>7850 && z<0 || newtownAt(x,z) || onApproach(x,z) || onOldApron(x,z) || oldBankAt(x,z) || x > -107 && x < 123 && z > -1493 && z < -1328 || x>320&&x<1020&&z>2160&&z<3310 || x>78&&x<188&&z>2794&&z<2940 || x>1818&&x<2114&&z>98&&z<351 || x>575&&x<1007&&z>330&&z<683 ?
    crossings.terrain.heightAt(x,z):ground.heightAt(x,z)};
  const updateMobile=mobileMesh(districtGround,scene,Triangles,collision);
  const updateLamps = streetLamps(lamps, districtGround, scene);
  const updateGrowth = groundGrowth(scene,districtGround,season);
  await treesReady;
  const updateFoliage = foliage(data.treeCells,districtGround,scene,gardenTrees,garden,season);
  const replacedFence=mosqueFence.flat().join(',');
  const mapFences=(data.fences ?? []).filter(fence=>!municipalFenceReplacements.has(fence[3].join(',')) && fence[3].join(',')!==replacedFence && !hasMillWall(fence[3]));
  const updateFences = fencesMesh([...mapFences,...municipalMapFenceParts].map(worksFence)
    .filter(fence => fence && keepWaterWorksFence(fence) && keepBreadFence(fence)), districtGround, scene);

  const lastDetail = new THREE.Vector3(Infinity, Infinity, Infinity);
  const lastShadow = new THREE.Vector3(Infinity, Infinity, Infinity);
  const shadowFocus = new THREE.Vector3();
  let shadowSize = 105;
  const [left, top, right, bottom] = data.bounds;
  const walkOutline = data.walkOutline && pairs(data.walkOutline);
  await progress('Первый вид города', 93);
  return {
    camera, scene,
    plantLabelOverrides: skalnyMineLabelOverrides,
    selectWorkshop: workshops.select,
    selectStore:east.selectStore,
    selectEast(era) {
      if(collision.era===era)return;
      updateEast.select(era);
      // A newly visible layer may still have the detail and shadow ranges
      // of the last village. T can switch periods without moving the camera.
      lastDetail.set(Infinity,Infinity,Infinity);
      lastShadow.set(Infinity,Infinity,Infinity);
    },
    get eastEra(){return collision.era;},
    selectPark:updateMunicipal.selectPark,
    parkMatches:updateMunicipal.matches,
    resize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      // Bound pixel cost on HiDPI displays without changing the UI scale.
      const {innerWidth:w,innerHeight:h}=window;
      const ratio=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(2900000/(w*h)));
      renderer.setDrawingBufferSize(w,h,ratio);
    },
    melt, garden, takman,
    passable(x, z, feet) {
      const atGarden = garden.nav.test(x,z,feet);
      if (atGarden !== undefined) return atGarden;
      const workshop = workshops.passable(x,z,feet);
      if (workshop !== undefined) return workshop;
      const steel=melt.passable(x,z,feet);
      if (steel!==undefined) return steel;
      if (x < left || x > right || z < top || z > bottom) return false;
      if (walkOutline && !inside(x, z, walkOutline) && !greenhouseWalkable(x, z)) return false;
      if (!forecourt.allowed(x,z,feet))return false;
      if (!bridgeAt(bridges, x, z) && waterRings.some(q => x>=q.l && x<=q.r && z>=q.t && z<=q.b && inArea(x,z,q.rings)) && !westWaterCrossing(x,z)) return false;
      return !collision.near(x, z).some(rings => {
        if(rings.era&&rings.era!==collision.era)return false;
        if(rings.park && !updateMunicipal.matches(rings.park))return false;
        if (inArea(x, z, rings)) return true;
        return rings.some(loop => loop.some((point, i) => distanceToEdge(x, z, point, loop[(i + 1) % loop.length])[0] < 0.31));
      });
    },
    heightAt(x, z, feet) {
      const floor = garden.nav.at(x,z,feet) ?? stepsAt(x,z) ?? workshops.heightAt(x,z,feet) ?? melt.heightAt(x,z,feet) ?? collision.porchAt(x,z);
      if (floor !== undefined) return floor;
      const bridge = bridgeAt(bridges, x, z, feet);
      return bridge ? bridge.heightAt(x, z) + bridge.lift
        : (crossings.heightAt(x, z) ?? works.heightAt?.(x, z) ?? gateHeight(x,z,crossings.terrain.heightAt) ?? crossings.terrain.heightAt(x, z));
    },
    nearestStreet(x, z) {
      let nearest = 70;
      let title = '';
      for (const { name, points, era } of labels) {
        if(era&&era!==collision.era)continue;
        for (let i = 1; i < points.length; i++) {
          const [distance] = distanceToEdge(x, z, points[i - 1], points[i]);
          if (distance < nearest) {
            nearest = distance;
            title = name;
          }
        }
      }
      return title;
    },
    draw(time) {
      skyDome.position.copy(camera.position);
      water.material.uniforms.time.value = time;
      const { x, y, z } = camera.position;
      // Across the valley the old haze obscured even the near escarpment
      // in a narrow lens. Fade to the usual density in the wide walking view.
      const valleyLens=clamp((53-camera.fov)/32,0,1);
      const valleyView=clamp((2550-Math.hypot(x-1265,z-875))/710,0,1);
      scene.fog.density=.00045-.00021*valleyLens*valleyView;
      takman.update(x,z,time);
      const gardenChanged = garden.update(x,y,z,time);
      if(garden.farTrees)garden.farTrees.visible=!garden.root.visible;
      const exhibit=workshops.update(x,z,y);
      if(exhibit) {
        renderer.render(exhibit,camera);
        return;
      }
      updateGrowth(x,z,y);
      melt.draw(time,x,z,y);
      earthworks.move(time, x, z);
      waterWorks.move(time);
      museum.move(time);
      updateMunicipal.move(time,x,z);
      if (lastDetail.distanceTo(camera.position) > 27) {
        lastDetail.copy(camera.position);
        district.update(x,z,y);
        updateTransmission(x,z);
        updateMobile(x,z);
        collision.updateHouses(x,z,y-ground.heightAt(x,z));
        collision.updateQuarter(x,z);
        updateFoliage(x,z,y);
        updatePaving?.(x,z);
        updateLamps?.(x,z);
        updateFences(x, z, y - ground.heightAt(x, z));
        updatePlant?.(x, z, y);
        works.update(x, z);
        earthworks.update(x, z);
        updateLyamino(x, z);
        valley.update(x,z);
        updateCemeteries(x,z,y);
        updateLyaminoSouth(x, z);
        waterWorks.update(x, z);
        updateBread(x, z);
        updateGreenhouses(x, z);
        updateCivic(x, z);
        updateKdc(x,z);
        updateYunosti(x, z);
        station.update(x,z);
        updateMunicipal(x, z);
        updateEastYards(x,z);
        east.update(x,z);
        updateOgonek(x, z);
        museum.update(x, z);
        updateSkalnyMine(x, z);
        updateSkalny(x, z);
        crossings.terrain.west.move?.(x,z);
      updateWest(x,z,y);
      updateEast(x,z,y);
        updateBridges(x, z, y);
        updateStation(x, z);
        updatePeninsula(x, z);
      }
      // The shadow box (210 m) lies on the ground under the walker. In flight (more than 40 m up) it grows and moves
      // forward onto the ground in view; below that height (walks, roof viewpoints of #view) nothing changes.
      const rise = Math.max(0, y - ground.heightAt(x, z) - 40);
      camera.getWorldDirection(shadowFocus);
      // На облёте сада центр теней на земле перед камерой. У дома остаётся
      // прежний масштаб для мелких деталей, в том числе внутри комнат.
      const [gx,gz] = garden.root.visible ? gardenLocal(x,z) : [Infinity,Infinity];
      const above = y-ground.heightAt(x,z);
      const overGardens = gx>=-204 && gx<94 && gz>=-190 && gz<=80 && above>6.45;
      const ahead = overGardens ? Math.min(above/Math.max(.211,-shadowFocus.y),156) : Math.min(rise * 0.9, 160);
      shadowFocus.set(x + shadowFocus.x * ahead, 0, z + shadowFocus.z * ahead);
      shadowFocus.y = ground.heightAt(shadowFocus.x, shadowFocus.z);
      const onPlot = !overGardens && Math.hypot(x-gardenOrigin[0],z-gardenOrigin[1],(y-gardenBase)*.64)<39;
      if (onPlot) shadowFocus.set(gardenOrigin[0],gardenBase+1.3,gardenOrigin[1]);
      const size = onPlot ? 23.5 : overGardens ? (above>42?151:ahead>39?78:42) : Math.min(105 + rise * 0.8, 360);
      const gardenLighting = onPlot || overGardens;
      if (gardenChanged || lastShadow.distanceTo(shadowFocus) > (overGardens?size*.34:27) || Math.abs(size - shadowSize) > shadowSize * 0.15
          || (size === 105 && shadowSize !== 105)) {
        lastShadow.copy(shadowFocus);
        if (size !== shadowSize) {
          shadowSize = size;
          Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size });
          sun.shadow.camera.updateProjectionMatrix();
          sun.shadow.bias = gardenLighting ? -.000032*size/23.5 : -.00018;
          skyDome.material.uniforms.sun.value = gardenLighting ? gardenSun : sunlight;
          sun.shadow.normalBias = gardenLighting ? .016 * size / 23.5 : 0.27 * size / 105;   // keep the bias at about the same number of texels
        }
        sun.target.position.copy(shadowFocus);
        sun.position.copy(sun.target.position).addScaledVector(gardenLighting ? gardenSun : sunlight, 195);
        renderer.shadowMap.needsUpdate = true;
      }
      updatePlantSmoke(time, camera);
      renderer.render(scene, camera, rise);
      collision.stageHouses();
    },
  };
}
