
const fs = require('fs');

// Load the test queries
function loadTestSet(path) {
  const lines = fs.readFileSync(path, 'utf8').trim().split('\n').slice(1);

  return lines.map(line => {
    const [query, ids] = line.split(',');
    return {
      query,
      correctIds: ids.split(';').map(Number)
    };
  });
}

const testSet = loadTestSet('test-set.csv');
const results = JSON.parse(
  fs.readFileSync('search-results.json', 'utf8')
);

// TODO 1: Reciprocal Rank Fusion
function rrfFuse(keywordIds, semanticIds, k = 60) {
  const scores = new Map();

  // Add scores from keyword results
  keywordIds.forEach((id, index) => {
    const rank = index + 1;
    scores.set(id, (scores.get(id) || 0) + 1 / (k + rank));
  });

  // Add scores from semantic results
  semanticIds.forEach((id, index) => {
    const rank = index + 1;
    scores.set(id, (scores.get(id) || 0) + 1 / (k + rank));
  });

  // Sort IDs by highest combined score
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

// Evaluation helpers
const rr = (ids, correctIds) => {
  const rank = rankOf(ids, correctIds);
  return rank ? 1 / rank : 0;
};

const mean = values =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const systems = ['keyword', 'semantic', 'hybrid'];

const rrs = {
  keyword: [],
  semantic: [],
  hybrid: []
};

const hits = {
  keyword: 0,
  semantic: 0,
  hybrid: 0
};

const rows = [];

// Evaluate all queries
for (const { query, correctIds } of testSet) {
  const keyword = results[query].keyword;
  const semantic = results[query].semantic;

  const hybrid = rrfFuse(keyword, semantic, 60);

  const lists = {
    keyword,
    semantic,
    hybrid
  };

  // TODO 3: Calculate reciprocal rank and Recall@10
  for (const system of systems) {
    rrs[system].push(rr(lists[system], correctIds));

    if (rankOf(lists[system], correctIds, 10) !== null) {
      hits[system]++;
    }
  }

  rows.push({
    query,
    keyword: rankOf(keyword, correctIds),
    semantic: rankOf(semantic, correctIds),
    hybrid: rankOf(hybrid, correctIds)
  });
}

// TODO 4: Print the Markdown comparison table
const n = testSet.length;

console.log('| Query | Keyword rank | Semantic rank | Hybrid rank |');
console.log('|---|---:|---:|---:|');

for (const row of rows) {
  console.log(
    `| ${row.query} | ${row.keyword ?? 'miss'} | ${row.semantic ?? 'miss'} | ${row.hybrid ?? 'miss'} |`
  );
}

const summary = systems
  .map(system => {
    const mrr = mean(rrs[system]).toFixed(2);
    const recall = (hits[system] / n).toFixed(2);

    return `**MRR ${mrr} · Recall@10 ${recall}**`;
  })
  .join(' | ');

console.log(`| **Summary** | ${summary} |`);
