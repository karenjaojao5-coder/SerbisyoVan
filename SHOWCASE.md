## My system: SerbisyoVan: School Service Van Operator

**Developer:** Karen Jao-Jao (BSIT-3C)

### The problem in my own words
A school service operator manually tracks pupil seat counts and monthly collection fees using paper records. Because of this, vans occasionally become overcrowded beyond their maximum seating capacity, and tracking unpaid monthly fees becomes disorganized. This system eliminates overcrowding by automatically monitoring available van seats and streamlines fee tracking for both operators and parents.

### Roles
| Role | What they can do |
| --- | --- |
| Operator | Manage vans, pupil assignments, monitor monthly fees, and track available seating capacity. |
| Parent | View assigned vans, daily schedules, and the monthly payment status of their own children. |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| users | id, username, password_hash, role |
| vans | id, plate_number, model, seat_count, route |
| pupils | id, parent_id, van_id, name, school, pickup_point |
| monthly_fees | id, pupil_id, month, amount, status |

### Key feature
The system tracks remaining seats per van and automatically blocks new pupil assignments if a van has reached full capacity. This rule is strictly enforced in the PHP backend to prevent data bypasses, alongside generating a real-time list of unpaid monthly fees.

### Rules (who can do what)
- Only the Operator can add, update, or delete vans, pupil assignments, and financial records.
- Parents are restricted to viewing only the schedule, van details, and fees linked to their respective children.
- No pupil can be assigned to a van if the current passenger count equals or exceeds the van's total seat capacity.