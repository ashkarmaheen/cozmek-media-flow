on conflict(permission_key) do nothing;

-- Digital Marketer receives the initial marketing permissions. Admin remains a separate account flag.
insert into public.role_permissions(role_id,permission_id)
select r.id,p.id from public.roles r cross join public.permissions p
where r.name='Digital Marketer' and p.permission_key in ('marketing.view','marketing.manage')
on conflict do nothing;

insert into public.workflow_templates(name,description,is_active)
select 'Video Production Workflow','Cozmek default workflow: videography, parallel editing and design, admin approval gate and digital marketing.',true
where not exists(select 1 from public.workflow_templates where name='Video Production Workflow');

insert into public.workflow_template_versions(template_id,version_number,status,change_summary,published_at)
select t.id,1,'draft','Initial production workflow',null
from public.workflow_templates t where t.name='Video Production Workflow'
on conflict(template_id,version_number) do nothing;

with v as (select id from public.workflow_template_versions where template_id=(select id from public.workflow_templates where name='Video Production Workflow') and version_number=1),
step_data(step_key,step_name,description,stage_type,department_name,role_name,sequence_order,is_optional,depends_on,required_deliverables,deadline_offset_days,instructions) as (values
 ('videography','Videography','Capture the planned shoot and submit raw footage.','task','Videography','Videographer',1,false,array[]::text[],'["Raw footage"]'::jsonb,2,'Upload raw footage and add the shoot handoff notes.'),
 ('video_editing','Video editing','Edit raw footage and prepare the final video export.','task','Video Editing','Video Editor',2,false,array['videography']::text[],'["Final video"]'::jsonb,5,'Use the approved raw footage and submit the final video export.'),
 ('graphic_design','Graphic design','Create the thumbnail, poster or supporting visual asset.','task','Graphic Design','Graphic Designer',3,false,array['videography']::text[],'["Thumbnail / poster"]'::jsonb,4,'Prepare the required creative asset and submit the final design.'),
 ('digital_marketing','Digital marketing','Prepare captions, hashtags, platform schedule and record publishing.','task','Digital Marketing','Digital Marketer',4,false,array['video_editing','graphic_design']::text[],'[]'::jsonb,2,'Prepare captions, hashtags and platform selection, schedule the post, then record the public URL and performance after publishing.')
)
insert into public.workflow_steps(workflow_version_id,step_key,step_name,description,stage_type,department_id,role_id,sequence_order,is_optional,depends_on,required_deliverables,deadline_offset_days,instructions)
select v.id,s.step_key,s.step_name,s.description,s.stage_type,d.id,r.id,s.sequence_order,s.is_optional,s.depends_on,s.required_deliverables,s.deadline_offset_days,s.instructions
from v cross join step_data s
left join public.departments d on d.name=s.department_name
left join public.roles r on r.name=s.role_name
on conflict(workflow_version_id,step_key) do nothing;

update public.workflow_template_versions
set status='published', published_at=now()
where template_id=(select id from public.workflow_templates where name='Video Production Workflow')
  and version_number=1 and status='draft';

commit;
