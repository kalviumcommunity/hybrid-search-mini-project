
const fs = require('fs');

// Load inputs
function loadTestSet(path) {
  const lines = fs.readFileSync(path, 'utf8').trim().split('\n').slice(1);
  return lines.map(line => {
    const [query, ids] = line.split(',');
    return { query, correctIds: ids.split(';').map(Number) };
  });
}

const testSet = loadTestSet('test-set.csv');
const results = JSON.parse(fs.readFileSync('search-results.json', 'utf8'));

// TODO 1: Reciprocal Rank Fusion
function rrfFuse(keywordIds, semanticIds, k = 60) {
  const scores = new Map();

  keywordIds.forEach((id, index) => {
    scores.set(id, (scores.get(id) || 0) + 1 / (k + index + 1));
  });

  semanticIds.forEach((id, index) => {
    scores.set(id, (scores.get(id) || 0) + 1 / (k + index + 1));
  });

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}

// TODO 2: Find the rank of the first correct result
function rankOf(ids, correctIds, cutoff = Infinity) {
  const limit = Math.min(ids.length, cutoff);

  for (let i = 0; i < limit; i++) {
    if (correctIds.includes(ids[i])) {
      return i + 1;
    }
  }

  return null;
}

// Helpers
const rr = (ids, correctIds) => {
  const rank = rankOf(ids, correctIds);
  return rank ? 1 / rank : 0;
};

const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

const systems = ['keyword', 'semantic', 'hybrid'];
const rrs = { keyword: [], semantic: [], hybrid: [] };
const hits = { keyword: 0, semantic: 0, hybrid: 0 };
const rows = [];

for (const { query, correctIds } of testSet) {
  const kw = results[query].keyword;
  const sem = results[query].semantic;
  const hyb = rrfFuse(kw, sem, 60);

  const lists = { keyword: kw, semantic: sem, hybrid: hyb };

  // TODO 3: Calculate reciprocal rank and Recall@10 hits
  for (const s of systems) {
    rrs[s].push(rr(lists[s], correctIds));

    if (rankOf(lists[s], correctIds, 10) !== null) {
      hits[s]++;
    }
  }

  rows.push({
    query,
    kw: rankOf(kw, correctIds),
    sem: rankOf(sem, correctIds),
    hyb: rankOf(hyb, correctIds)
  });
}

// TODO 4: Print comparison table
const n = testSet.length;

console.log('| Query | Keyword Rank | Semantic Rank | Hybrid Rank |');
console.log('|---|---:|---:|---:|');

for (const row of rows) {
  console.log(
    `| ${row.query} | ${row.kw ?? 'miss'} | ${row.sem ?? 'miss'} | ${row.hyb ?? 'miss'} |`
  );
}

console.log(
  `| **Summary** | **MRR: ${mean(rrs.keyword).toFixed(2)}, Recall@10: ${(hits.keyword / n).toFixed(2)}** | **MRR: ${mean(rrs.semantic).toFixed(2)}, Recall@10: ${(hits.semantic / n).toFixed(2)}** | **MRR: ${mean(rrs.hybrid).toFixed(2)}, Recall@10: ${(hits.hybrid / n).toFixed(2)}** |`
);
