const { Op } = require('sequelize');

// R10: every list API is paginated: ?page=1&limit=10
const paging = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  return { page, limit, offset: (page - 1) * limit };
};

const paged = (rows, total, { page, limit }) => ({
  data: rows,
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
});

// Partial match. MySQL's default collation makes LIKE case-insensitive.
const like = (text) => ({ [Op.like]: `%${String(text).trim().replace(/[\\%_]/g, '\\$&')}%` });

// Runs a paginated findAndCountAll with includes
const listPage = async (Model, query, options) => {
  const p = paging(query);
  const { rows, count } = await Model.findAndCountAll({
    ...options,
    limit: p.limit,
    offset: p.offset,
    distinct: true,
    subQuery: false,
  });
  return paged(rows, count, p);
};

module.exports = { paging, paged, like, listPage };
