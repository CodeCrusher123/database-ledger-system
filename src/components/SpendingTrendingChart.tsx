export function SpendingTrendChart() {
  // TODO: Implement the actual 6-month trend logic here when needed

  return (
    <div className="category-chart-card">
      <div className="category-chart-header">
        <div>
          <h3 className="category-chart-title">6-Month Spending Trend</h3>
          <p className="category-chart-description">
            Monthly expenditure across the last 6 months
          </p>
        </div>
      </div>

      <div className="category-chart-container">
        <div className="trend-chart-placeholder">
          <p className="trend-chart-placeholder-title">Not enough data yet</p>
          <p className="trend-chart-placeholder-text">
            Add expenses across more dates and months to view your 6-month
            spending trend.
          </p>
        </div>
      </div>
    </div>
  );
}
