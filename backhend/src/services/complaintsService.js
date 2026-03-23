// Şikayet ve dashboard veri erişimi; akıllı öncelik motoru ile zenginleştirilmiş yanıtlar.
const pool = require("../db/pool");
const { computePriority } = require("../utils/priorityEngine");

const ALLOWED_FILTERS = ["category", "neighborhood", "status"];
const ALLOWED_STATUSES = ["open", "in_progress", "closed"];

const SELECT_FIELDS = `
  id, title, description, category, neighborhood, status,
  priority_score, priority_level, priority_reason,
  latitude, longitude, created_at, updated_at
`;

function buildFiltersQuery(filters = {}) {
  const conditions = [];
  const values = [];

  ALLOWED_FILTERS.forEach((key) => {
    if (filters[key]) {
      values.push(filters[key]);
      conditions.push(`${key} = $${values.length}`);
    }
  });

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  return { whereClause, values };
}

/** Mahalle bazında açık + işlemde kayıt sayıları (yoğunluk hesabı için). */
async function fetchNeighborhoodActiveCounts() {
  const result = await pool.query(`
    SELECT neighborhood, COUNT(*)::int AS count
    FROM complaints
    WHERE status IN ('open', 'in_progress')
    GROUP BY neighborhood
  `);
  const map = {};
  result.rows.forEach((row) => {
    map[row.neighborhood] = row.count;
  });
  return map;
}

/**
 * Tek satır için güncel öncelik hesabı; yoğunluk haritası ile birlikte kullanılır.
 */
function enrichComplaintRow(row, densityMap) {
  if (!row) return null;
  const density = densityMap[row.neighborhood] || 0;
  const computed = computePriority(row, density);
  return {
    ...row,
    priority_score: computed.priority_score,
    priority_level: computed.priority_level,
    priority_reason: computed.priority_reason,
  };
}

async function getAllComplaints(filters) {
  const { whereClause, values } = buildFiltersQuery(filters);
  const query = `
    SELECT ${SELECT_FIELDS}
    FROM complaints
    ${whereClause}
    ORDER BY created_at DESC;
  `;
  const result = await pool.query(query, values);
  const densityMap = await fetchNeighborhoodActiveCounts();
  return result.rows.map((row) => enrichComplaintRow(row, densityMap));
}

async function getComplaintById(id) {
  const query = `
    SELECT ${SELECT_FIELDS}
    FROM complaints
    WHERE id = $1;
  `;
  const result = await pool.query(query, [id]);
  const row = result.rows[0] || null;
  if (!row) return null;
  const densityMap = await fetchNeighborhoodActiveCounts();
  return enrichComplaintRow(row, densityMap);
}

async function createComplaint(payload) {
  const {
    title,
    description,
    category,
    neighborhood,
    status = "open",
    latitude = null,
    longitude = null,
  } = payload;

  const densityMap = await fetchNeighborhoodActiveCounts();
  const isActive = status === "open" || status === "in_progress";
  const effectiveDensity = (densityMap[neighborhood] || 0) + (isActive ? 1 : 0);

  const tempRow = {
    title,
    description,
    category,
    neighborhood,
    status,
    created_at: new Date().toISOString(),
  };

  const computed = computePriority(tempRow, effectiveDensity);

  const query = `
    INSERT INTO complaints (
      title, description, category, neighborhood, status,
      priority_score, priority_level, priority_reason,
      latitude, longitude
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10)
    RETURNING ${SELECT_FIELDS};
  `;
  const values = [
    title,
    description,
    category,
    neighborhood,
    status,
    computed.priority_score,
    computed.priority_level,
    JSON.stringify(computed.priority_reason),
    latitude,
    longitude,
  ];
  const result = await pool.query(query, values);
  const inserted = result.rows[0];
  const freshDensity = await fetchNeighborhoodActiveCounts();
  return enrichComplaintRow(inserted, freshDensity);
}

async function updateComplaintStatus(id, status) {
  const query = `
    UPDATE complaints
    SET status = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING ${SELECT_FIELDS};
  `;
  const result = await pool.query(query, [status, id]);
  const row = result.rows[0] || null;
  if (!row) return null;

  const densityMap = await fetchNeighborhoodActiveCounts();
  const enriched = enrichComplaintRow(row, densityMap);

  await pool.query(
    `UPDATE complaints SET priority_score = $1, priority_level = $2, priority_reason = $3::jsonb WHERE id = $4`,
    [
      enriched.priority_score,
      enriched.priority_level,
      JSON.stringify(enriched.priority_reason),
      id,
    ]
  );

  return enriched;
}

async function getDashboardSummary() {
  const totalQuery = "SELECT COUNT(*)::int AS total_complaints FROM complaints;";
  const byCategoryQuery = `
    SELECT category, COUNT(*)::int AS count
    FROM complaints
    GROUP BY category
    ORDER BY count DESC;
  `;
  const byNeighborhoodQuery = `
    SELECT neighborhood, COUNT(*)::int AS count
    FROM complaints
    GROUP BY neighborhood
    ORDER BY count DESC;
  `;
  const byStatusQuery = `
    SELECT status, COUNT(*)::int AS count
    FROM complaints
    GROUP BY status
    ORDER BY count DESC;
  `;
  const last7DaysQuery = `
    SELECT TO_CHAR(day, 'YYYY-MM-DD') AS day, COALESCE(COUNT(c.id), 0)::int AS count
    FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day') AS day
    LEFT JOIN complaints c ON DATE(c.created_at) = DATE(day)
    GROUP BY day
    ORDER BY day;
  `;
  const recentComplaintsQuery = `
    SELECT ${SELECT_FIELDS}
    FROM complaints
    ORDER BY created_at DESC
    LIMIT 5;
  `;
  const topRiskNeighborhoodQuery = `
    SELECT neighborhood, COUNT(*)::int AS active_count
    FROM complaints
    WHERE status IN ('open', 'in_progress')
    GROUP BY neighborhood
    ORDER BY active_count DESC
    LIMIT 1;
  `;
  const topCategoryOpenQuery = `
    SELECT category, COUNT(*)::int AS open_count
    FROM complaints
    WHERE status = 'open'
    GROUP BY category
    ORDER BY open_count DESC
    LIMIT 1;
  `;

  const allForPriorityQuery = `
    SELECT ${SELECT_FIELDS} FROM complaints;
  `;

  const [
    total,
    byCategory,
    byNeighborhood,
    byStatus,
    last7Days,
    recentComplaints,
    topRiskRow,
    topCategoryOpenRow,
    allRows,
  ] = await Promise.all([
    pool.query(totalQuery),
    pool.query(byCategoryQuery),
    pool.query(byNeighborhoodQuery),
    pool.query(byStatusQuery),
    pool.query(last7DaysQuery),
    pool.query(recentComplaintsQuery),
    pool.query(topRiskNeighborhoodQuery),
    pool.query(topCategoryOpenQuery),
    pool.query(allForPriorityQuery),
  ]);

  const densityMap = await fetchNeighborhoodActiveCounts();
  const enriched = allRows.rows.map((row) => enrichComplaintRow(row, densityMap));

  const criticalComplaintsCount = enriched.filter((r) => r.priority_level === "critical").length;
  const highPriorityComplaintsCount = enriched.filter((r) => r.priority_level === "high").length;

  const topRiskNeighborhood = topRiskRow.rows[0]
    ? {
        neighborhood: topRiskRow.rows[0].neighborhood,
        activeCount: topRiskRow.rows[0].active_count,
      }
    : null;

  const topCategoryByOpenCount = topCategoryOpenRow.rows[0]
    ? {
        category: topCategoryOpenRow.rows[0].category,
        openCount: topCategoryOpenRow.rows[0].open_count,
      }
    : null;

  const recentEnriched = recentComplaints.rows.map((row) => enrichComplaintRow(row, densityMap));

  /** Öncelik puanı 7+ (eski API ile uyumlu tek sayı). */
  const highPriorityCount = enriched.filter((r) => r.priority_score >= 7).length;

  return {
    totalComplaints: total.rows[0].total_complaints,
    highPriorityCount,
    criticalComplaintsCount,
    highPriorityComplaintsCount,
    topRiskNeighborhood,
    topCategoryByOpenCount,
    complaintsByCategory: byCategory.rows,
    complaintsByNeighborhood: byNeighborhood.rows,
    complaintsByStatus: byStatus.rows,
    complaintsLast7Days: last7Days.rows,
    recentComplaints: recentEnriched,
  };
}

module.exports = {
  ALLOWED_STATUSES,
  getAllComplaints,
  getComplaintById,
  createComplaint,
  updateComplaintStatus,
  getDashboardSummary,
};
