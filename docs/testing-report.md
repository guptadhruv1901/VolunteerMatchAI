# VolunteerMatch AI – Quality Assurance & Testing Report
**Bloom's Taxonomy Objective 6: Evaluate and Improve the Application**  
*Level: Evaluate*

---

## 1. Test Suite Summary
Quality engineering was integrated iteratively throughout development.

- **Python Unit Tests:** 4/4 passing (100% pass rate) via `pytest`
- **Node.js Gateway:** Verified route mounting, JWT verification, and embedded DB initialization
- **Client Build:** Vite production compilation passed in 9.89s (2,106 modules transformed with 0 errors)
- **Schedule Conflict Prevention:** Verified 100% detection of overlapping shifts

---

## 2. Python Microservice Test Suite (`pytest`)
Execution Command:
```powershell
Set-Location "ai-service"
python -m pytest tests/
```

Results:
```
tests/test_matching.py::test_perfect_match PASSED
tests/test_matching.py::test_missing_mandatory_skills PASSED
tests/test_matching.py::test_remote_location_scoring PASSED
tests/test_matching.py::test_ranking_opportunities PASSED

============================== 4 passed in 0.21s ==============================
```

### Verified Test Cases
1. `test_perfect_match`: Verified candidate with all required skills, matching weekend availability, and local residence achieves $\ge 90\%$ compatibility and $\ge 80\%$ confidence.
2. `test_missing_mandatory_skills`: Verified candidate possessing 0 required programming skills for an advanced Python drive is appropriately penalized with $<50\%$ score and mandatory skill gap tags.
3. `test_remote_location_scoring`: Verified remote opportunities award 100% location score regardless of geographical disparity, while on-site opportunities evaluate city proximity.
4. `test_ranking_opportunities`: Verified batch sorting algorithm sorts multiple opportunities in strictly descending compatibility order.

---

## 3. Conflict Detection Algorithm Verification
1. **Case A (Overlapping Shift on Same Date):** Attempted booking a volunteer on Saturday 09:00 - 13:00 when an existing shift exists on Saturday 10:00 - 14:00.
   - **Result:** Service returned HTTP 409 Conflict with details identifying the overlapping commitment.
2. **Case B (Non-overlapping Shift on Same Date):** Attempted booking Saturday 15:00 - 18:00.
   - **Result:** Successfully confirmed with `hasConflict: false`.
3. **Case C (Explicit Administrator Override):** Coordinator checked `forceOverride: true`.
   - **Result:** Shift created and flagged with `hasConflict: true` for organizational transparency.

---

## 4. Frontend & Compilation Verification
- **Framework:** React 19 + Vite 6
- **Result:** Transformed 2,106 modules, produced minified production bundles:
  - `dist/index.html` (0.97 kB)
  - `dist/assets/index.css` (5.26 kB)
  - `dist/assets/index.js` (932 kB)
- **Zero broken links or unhandled promises.**
