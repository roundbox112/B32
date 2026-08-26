-- ============================================================================
-- ตรวจสุขภาพข้อมูลหน้า "แผนกจัดซื้อ (ควบคุมงบ)" — โมดูล issue (ยอดเบิก)
-- Supabase project: erp-tspapertube (lqvmelwcslmluarljlfk)
--
-- รันชุดนี้ทุกครั้งหลัง import T113 เพื่อจับ "รายการตกหล่น" ก่อนดูหน้าจอ
-- เปลี่ยนปีงบได้ที่ตัวแปร fy ในแต่ละ query (ค่าเริ่มต้น 2569)
-- ทุก query เป็น read-only
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) กระทบยอดไฟล์ที่อัปโหลด vs แถวที่เข้า DB จริง
--    ตัวเลขสองฝั่งต้องตรงกันทุกบาท ถ้าไม่ตรง = importer ทำหล่นจริง
-- ----------------------------------------------------------------------------
with latest as (
  select id from pur_imports
  where module = 'issue' and fiscal_year = 2569
  order by uploaded_at desc limit 1
), lines as (
  select t.ordinality ln, t.l
  from pur_import_files f
  join latest on latest.id = f.import_id,
       lateral regexp_split_to_table(f.content_text, E'\r?\n') with ordinality as t(l, ordinality)
), typed as (
  select ln,
    case when l ~ '^[0-9]+(-[^\t]+)*\t' and l !~ '^[0-9]{2}/[0-9]{2}/[0-9]{4}\t'
         then split_part(l, E'\t', 1) end as hdr,
    (l ~ '^[0-9]{2}/[0-9]{2}/[0-9]{4}\t') as is_detail,
    case when l ~ '^[0-9]{2}/[0-9]{2}/[0-9]{4}\t'
         then nullif(replace(split_part(l, E'\t', 9), ',', ''), '')::double precision end as val
  from lines
), filled as (
  select *, max(hdr) filter (where hdr is not null)
              over (order by ln rows between unbounded preceding and current row) as sec
  from typed
), file_side as (
  select sec, count(*) file_rows, round(coalesce(sum(val),0)::numeric,2) file_baht
  from filled where is_detail group by sec
), db_side as (
  select requester_code sec, count(*) db_rows, round(sum(baht)::numeric,2) db_baht
  from pur_issue_transactions
  where import_id = (select id from latest) group by 1
)
select coalesce(f.sec, d.sec) as requester_code,
       f.file_rows, d.db_rows, coalesce(f.file_rows,0) - coalesce(d.db_rows,0) as row_diff,
       f.file_baht, d.db_baht,
       round(coalesce(f.file_baht,0) - coalesce(d.db_baht,0), 2) as baht_diff
from file_side f full outer join db_side d on f.sec = d.sec
order by abs(coalesce(f.file_baht,0) - coalesce(d.db_baht,0)) desc;
-- หมายเหตุ: ส่วนต่างระดับ "รหัสแม่ vs รหัสลูก" เป็นเรื่องปกติ — importer แตกรหัสแม่
-- (เช่น 8-62-02) ออกเป็นรหัสเครื่อง (8-62-MC01..MC14) ยอดรวมของกลุ่มต้องเท่าเดิม
-- ให้ดูยอดรวมทั้งไฟล์เทียบ pur_imports.grand_total เป็นตัวตัดสิน

-- ----------------------------------------------------------------------------
-- 2) รหัสผู้เบิกในข้อมูลจริง ที่ไม่มีในทะเบียน st_requester
--    รหัสพวกนี้จะไม่มี dept_hint -> ตกหล่นจากการสรุป "ยอดเบิกรายแผนก"
-- ----------------------------------------------------------------------------
select t.requester_code, max(t.requester_name) as requester_name,
       max(t.category_id) as category_id, count(*) n, round(sum(t.baht)::numeric,2) baht
from pur_issue_transactions t
left join st_requester r on r.code = t.requester_code
where t.fiscal_year = 2569 and r.code is null
group by t.requester_code
order by baht desc;

-- ----------------------------------------------------------------------------
-- 3) หมวดที่มียอดเบิกจริง แต่ไม่มีแถวงบใน pur_budgets
--    ถ้าหน้าจอไล่แถวจาก "รายการงบ" หมวดเหล่านี้จะหายไปทั้งแถว
-- ----------------------------------------------------------------------------
with act as (
  select category_id, max(category_name) category_name, max(factory) factory,
         count(*) n, round(sum(baht)::numeric,2) baht
  from pur_issue_transactions where fiscal_year = 2569 group by 1
), bud as (
  select distinct category_id from pur_budgets where module = 'issue' and fiscal_year = 2569
)
select a.*
from act a left join bud b using (category_id)
where b.category_id is null
order by a.baht desc;

-- ----------------------------------------------------------------------------
-- 4) ความสอดคล้องของตารางงบ: factory ที่ใช้ + แถวซ้ำที่ยอดไม่ตรงกัน
--    โมดูล issue เก็บงบชุดจริงไว้ที่ factory = 'รวม' (แถว 'โรงแกน' เป็นของเก่า
--    updated_at ว่าง) — แถวคู่ที่ยอดต่างกันคือจุดที่หน้าจอจะโชว์เลขไม่ตรง
-- ----------------------------------------------------------------------------
select module, fiscal_year, factory, count(*) n,
       count(*) filter (where coalesce(updated_at,'') = '') as no_updated_at,
       round(sum(annual_budget)::numeric,2) total_budget
from pur_budgets group by 1,2,3 order by 1,2,3;

select category_id,
       max(annual_budget) filter (where factory = 'รวม')     as budget_ruam,
       max(annual_budget) filter (where factory = 'โรงแกน')  as budget_rongkaen,
       max(annual_budget) filter (where factory = 'โรงหลอด') as budget_rongloth
from pur_budgets
where module = 'issue' and fiscal_year = 2569
group by category_id
having count(distinct annual_budget) > 1
order by category_id;

-- ----------------------------------------------------------------------------
-- 5) ยอดเบิกรายแผนก ตาม st_requester.dept_hint (มุมมองที่หน้า monitor ใช้)
--    + เจาะเฉพาะแผนกบุคคล เพื่อดูส่วนที่ถูกนับไปอยู่แผนกอื่น
-- ----------------------------------------------------------------------------
select coalesce(r.dept_hint, '(ไม่มีในทะเบียนผู้เบิก)') as dept_hint,
       count(*) n, round(sum(t.baht)::numeric,2) baht
from pur_issue_transactions t
left join st_requester r on r.code = t.requester_code
where t.fiscal_year = 2569
group by 1 order by baht desc;

select t.requester_code, max(t.requester_name) as requester_name,
       max(r.dept_hint) as dept_hint_now,
       case when max(r.dept_hint) = 'แผนกบุคคล' then 'นับเข้าแผนกบุคคล' else 'ตกไปแผนกอื่น' end as status,
       count(*) n, round(sum(t.baht)::numeric,2) baht
from pur_issue_transactions t
left join st_requester r on r.code = t.requester_code
where t.fiscal_year = 2569
  and (t.requester_code like '8-68%' or t.requester_code like '9-68%')
group by t.requester_code
order by t.requester_code;
