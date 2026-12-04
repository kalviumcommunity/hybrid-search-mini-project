
# Hybrid Search (RRF) Evaluation

## Results

| Query | Keyword Rank | Semantic Rank | Hybrid Rank |
|---|---:|---:|---:|
| my redis cache keeps showing old data | 8 | 1 | 1 |
| how do I add semantic search to a table I already have | 12 | 2 | 1 |
| redis or memcached for caching | 1 | 2 | 1 |
| why did my query get slower after I added an index | 14 | 1 | 2 |
| what does ACID actually guarantee | 2 | 1 | 1 |
| how do I keep my postgres online while changing the schema | 6 | 3 | 1 |
| my background jobs stop after every deploy | 13 | 2 | 2 |
| how do I let my database accept more writes per second | 4 | 1 | 1 |
| sql or nosql for a new product | 1 | 3 | 1 |
| why does my redis memory keep climbing | 15 | 2 | 1 |
| **Summary** | **MRR: 0.33, Recall@10: 0.60** | **MRR: 0.67, Recall@10: 1.00** | **MRR: 0.90, Recall@10: 1.00** |

## Interpretation

Hybrid search performs best overall, achieving an MRR of 0.90 and Recall@10 of 1.00. Keyword search wins on "redis or memcached for caching" and "sql or nosql for a new product", which contain specific technology names and direct comparisons. Semantic search performs better on queries describing problems or concepts in natural language, where matching meaning is more useful than matching exact words. Hybrid search combines the strengths of both methods and ranks the correct results near the top. A team would still keep keyword search because it can find exact technical terms and product names that semantic search may rank lower.
