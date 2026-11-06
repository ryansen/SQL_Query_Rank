# Practice Pack: Questions 006-035

Thirty PostgreSQL exercises, each with a prompt, constrained schema, deterministic
small/medium/large data generator, and three reference solutions.

Small fixtures contain hand-checkable edge cases. Medium and large repeat independent
ID groups (20 and 1,000 copies). Regions, categories, and dates stay shared where
the task intentionally aggregates across groups. These sizes test scale, not every
possible production data distribution.

| ID | Challenge | Area | Difficulty |
| --- | --- | --- | --- |
| `q006_regional_paid_revenue` | Paid Revenue by Region | sales | easy |
| `q007_above_average_spenders` | Above-Average Customer Spending | sales | medium |
| `q008_running_daily_revenue` | Running Paid Revenue | sales | medium |
| `q009_regional_revenue_leaders` | Regional Revenue Leaders | sales | hard |
| `q010_two_month_buyers` | Customers Buying in Both Months | sales | medium |
| `q011_department_salary_average` | Above the Department Average | employees | medium |
| `q012_second_distinct_salary` | Second Distinct Salary | employees | medium |
| `q013_managers_direct_reports` | Managers with Multiple Direct Reports | employees | easy |
| `q014_department_payroll` | Department Payroll Including Empty Teams | employees | easy |
| `q015_out_earning_managers` | Employees Earning More Than Their Manager | employees | easy |
| `q016_stock_balances` | Current Stock per Product | inventory | easy |
| `q017_movement_free_categories` | Categories with an Unmoved Product | inventory | medium |
| `q018_category_price_leaders` | Most Expensive Products per Category | inventory | medium |
| `q019_reorder_shortfall` | Reorder Shortfall | inventory | medium |
| `q020_inventory_value` | Inventory Value by Category | inventory | medium |
| `q021_team_backlogs` | Open Ticket Backlog | support | easy |
| `q022_resolution_minutes` | Average Resolution Time | support | medium |
| `q023_overdue_urgent_tickets` | Urgent Tickets Past the Deadline | support | easy |
| `q024_ticket_calendar` | Ticket Counts Including Quiet Days | support | medium |
| `q025_resolution_rate` | Team Resolution Percentage | support | medium |
| `q026_passed_every_enrollment` | Passed Every Enrolled Course | learning | medium |
| `q027_course_pass_rates` | Course Pass Rates | learning | medium |
| `q028_course_high_scores` | Course High Scores with Ties | learning | medium |
| `q029_ungraded_enrollments` | Ungraded Work per Student | learning | easy |
| `q030_multi_course_students` | Students Taking Multiple Courses | learning | easy |
| `q031_three_day_streaks` | Users with a Three-Day Activity Streak | activity | hard |
| `q032_first_purchase_delay` | Days Until First Purchase | activity | medium |
| `q033_daily_active_users` | Daily Active Users | activity | easy |
| `q034_next_day_retention` | Signup Next-Day Retention | activity | hard |
| `q035_view_purchase_funnel` | Viewed Before Purchasing | activity | hard |

## Validation

The integration suite checks column names, values, and ordering for all three
solutions on every size. Small results must also match hand-calculated expected
answers. Set QUERYRANK_TEST_DSN to a disposable local PostgreSQL database, then run:

Additional boundary mutations check pending-only regions, purchases outside the
requested months, single-distinct-salary departments, zero-quantity movements,
second-level deadline boundaries, and simultaneous view/purchase events.

```bash
python -m unittest discover -s tests -p test_practice_pack.py -v
```

Tests create and remove schemas named test_q*. Keep real connection credentials
out of Git. These questions require no AI service or API key.
