// Look up the centreline knots added by the terrain fitter. Keys are the
// measured endpoints in centimetres, independent of the village load order.
export function joinApproaches(plan,extra) {
  return plan.roads.concat(extra.map(row=>{
    const p=row[3];
    const key=[...p[0],...p.at(-1)].map(v=>Math.round(v*100)).join(',');
    const path=plan.approaches?.[key];
    if(!path)return row;
    const fitted=row.slice();
    fitted[3]=path;
    return fitted;
  }));
}
