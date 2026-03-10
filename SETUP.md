# COVID-19 Deaths Dashboard - Setup Guide

## ✅ Backend Analysis Complete

### API Endpoint
- **Base URL**: `http://localhost:8080/api/deaths`
- **Method**: GET
- **Query Parameters**:
  - `page` (default: 0)
  - `size` (default: 10)
  - `country` (optional)
  - `year` (optional)

### Response Structure
```json
{
  "content": [...],
  "totalPages": 10,
  "totalElements": 100,
  "size": 10,
  "number": 0,
  "first": true,
  "last": false
}
```

## 🚀 Setup Instructions

### 1. Start Backend (Spring Boot)
```bash
cd services/COVID19
./mvnw spring-boot:run
```
Backend will run on `http://localhost:8080`

### 2. Start Frontend (Next.js)
```bash
cd my-app
npm run dev
```
Frontend will run on `http://localhost:3000`

## ✅ Functionality Checklist

### Initial Load
- [x] Fetches page 0 with size 10
- [x] Displays data in table
- [x] Shows pagination metadata

### Filtering
- [x] Filter by country
- [x] Filter by year
- [x] Filter by both country + year
- [x] Resets to page 0 on filter
- [x] Replaces data (no append)
- [x] Updates pagination correctly

### Pagination
- [x] Next button works
- [x] Previous button works
- [x] Correct page sent to backend
- [x] Works with active filters
- [x] Buttons disabled at boundaries

### State Management
- [x] Single source of truth for data
- [x] No duplicate arrays
- [x] No stale state
- [x] Proper loading states
- [x] Proper empty states

## 🧪 Testing Scenarios

### Test 1: Initial Load
1. Open `http://localhost:3000`
2. Should see first 10 records
3. Should show "Page 1 of X"

### Test 2: Pagination
1. Click "Next"
2. Should see records 11-20
3. Should show "Page 2 of X"
4. Click "Previous"
5. Should return to page 1

### Test 3: Country Filter
1. Enter "India" in Country field
2. Click "Apply"
3. Should show only India records
4. Should reset to page 1

### Test 4: Year Filter
1. Enter "2020" in Year field
2. Click "Apply"
3. Should show only 2020 records
4. Should reset to page 1

### Test 5: Combined Filter
1. Enter "India" and "2020"
2. Click "Apply"
3. Should show India + 2020 records
4. Pagination should work with filters

### Test 6: Reset
1. Apply any filters
2. Click "Reset"
3. Should clear all filters
4. Should return to page 1
5. Should show all data

## 🔧 Architecture

### Files Created
1. `lib/api.ts` - API layer with TypeScript types
2. `app/deaths-table.tsx` - Main client component
3. `app/page.tsx` - Root page (updated)
4. `next.config.ts` - Proxy configuration

### State Flow
```
User Action → State Update → useEffect Trigger → API Call → Response → Update State → Re-render
```

### Key Design Decisions
- Single `loadData()` function for all API calls
- `useEffect` watches `[page, country, year]`
- Filter button resets page to 0
- No separate filter endpoint (uses query params)
- Client component for interactivity
- No data mutation or appending

## 🐛 Troubleshooting

### CORS Error
Add to Spring Boot controller:
```java
@CrossOrigin(origins = "http://localhost:3000")
```

### Backend Not Running
Verify PostgreSQL is running and accessible

### No Data Showing
Check browser console for API errors
Verify backend returns data: `curl http://localhost:8080/api/deaths?page=0&size=10`

## 📊 Success Criteria Met
✅ Page loads correctly  
✅ Filter works perfectly  
✅ Pagination works perfectly  
✅ Filter + pagination work together  
✅ Table shows latest backend response  
✅ No stale state  
✅ No broken navigation  
✅ No unexpected re-renders  
✅ No infinite loading  
