import db from '@/lib/ControllerDB/db_connection';

export const getBuckwheatList = (buckwheat_type = 'kido', order_filter = null, show_bookmark = 0) => {
/*
*    buckwheat_type - тип карточки, нужен для получения списка выданных на карточку параметров
*    order_filter - указывается id фильтра. по которому будут отфильтрованы карточки, если null, то по названию
*    show_bookmark - указывает, нужно ли отображать флажок с отсутствием условий в карточке
* 
*    по рузельтату получаю массив доступных карточек указанного типа с рядом параметров
*/

    const sql = `
with filter as (
    select cast('${buckwheat_type}' as varchar) as buckwheat_type,
           cast('${order_filter}' as varchar) as order_filter,           
           cast(${show_bookmark} as integer) as show_bookmark
)
--
select record.id,
       record.name,
       b_type.synonim as record_type,
       (  select cast(
                    case when instr(t.value, ',') <> 0 
                         then substr(t.value, 1, instr(t.value, ',') - 1)
                         else t.value
                    end
                 as integer) as value
            from json_each(( select concat('{', record.filters, '}') as filters )) t
           where t.key = ft.order_filter
           limit 1
       ) as filter_order,
       case when record.requirements isnull and ft.show_bookmark = 1 then 1 else 0 end as show_bookmark
  from filter ft
       inner join c_buckwheat_type b_type on b_type.synonim = ft.buckwheat_type
        left join c_buckwheat_record record on record.buckwheat_type = b_type.id
             and record.show = 1             
 order by 3, record.name
    `;
     
    return db.prepare(sql).all();
}

export const getBuckwheatFilters = (buckwheat_id) => {
     // вывожу все фильтры доступные конкретному заклинанию
    const sql = `
with filter as (
    select cast(${buckwheat_id} as integer) as buckwheat_id
)
--
, filter_list as ( 
    -- список фильтров, которые выданы на карточку
    -- спрашиваю о разрешении использовать фильтры, значение не учитывается
    select bf.id,
           bf.code,
           bf.name,
           bf.position_id
      from json_each((
                    select json(concat('["', replace(tp.filters, ',', '","'), '"]'))
                      from filter ft 
                           left join c_buckwheat_record buckwheat on buckwheat.id = ft.buckwheat_id
                           left join c_buckwheat_type tp on tp.id = buckwheat.buckwheat_type
           )) t
           left join c_buckwheat_filter bf on bf.code = t.value                
)
--
, bt_filters as ( 
    -- список фильтров, которые выданы на заклинание
    -- получаю значения фильтров выданых на заклинание, разрешение не учитывается
    select t.key as filter_code,
           t.value as filter_item_list
      from json_each((
             select concat('{', br.filters, '}') as filters
               from filter ft
                    left join c_buckwheat_record br on br.id = ft.buckwheat_id
           )) t
)
--
, ft_values as (
    select bf.filter_code,
           '' as short_list,
           list.val as list,
           list.logo as logo
      from bt_filters bf
           left join (
                    select bf.filter_code,
                           string_agg(ft_item.name, ', ') as val,
                           max(ft_item.logo) as logo
                      from bt_filters bf
                           left join json_each(concat('[', bf.filter_item_list, ']')) t on 1=1
                           left join c_buckwheat_filter_item ft_item on ft_item.id = t.value
                     group by bf.filter_code
                ) list on list.filter_code = bf.filter_code
     where bf.filter_code <> 'components'
      
     union all

    select 'components' as filter_code,
           string_agg(case when t.value isnull then '.' else components.short_name end, '') as short_list,
           string_agg(case when t.value notnull then components.name end, ', ') as list,
           null as logo
      from (select ft_item.id,
                   substring(ft_item.name, 1, 1) as short_name,
                   ft_item.name
              from c_buckwheat_filter ft
                   left join c_buckwheat_filter_item ft_item on ft_item.filter = ft.id
                        and ft_item.value <> 'discard'
             where ft.code = 'components'
             order by ft_item.ord
            ) components
            left join json_each((
                        select concat('[', bf.filter_item_list, ']')
                          from bt_filters bf 
                         where bf.filter_code = 'components'
                 )) t on cast(t.value as integer) = components.id
)
--
select fl.id,
       fl.code as code,
       fl.name as name,
       fl.position_id,
       bf.filter_item_list as value,
       ft_v.short_list as show_value,
       ft_v.list as list_value,
       ft_v.logo
  from filter_list fl
       left join bt_filters bf on bf.filter_code = fl.code
       left join ft_values ft_v on ft_v.filter_code = fl.code
     `;
     return db.prepare(sql).all();
};


/*



--
, filter_list as ( 
    -- список фильтров, которые выданы на карточку
    -- спрашиваю о разрешении использовать фильтры, значение не учитывается
    select bf.id,
           bf.code,
           bf.name,
           bf.position_id
      from json_each((
                    select json(concat('["', replace(tp.filters, ',', '","'), '"]'))
                      from filter ft 
                           left join c_buckwheat_record buckwheat on buckwheat.id = ft.buckwheat_id
                           left join c_buckwheat_type tp on tp.id = buckwheat.buckwheat_type
           )) t
           left join c_buckwheat_filter bf on bf.code = t.value                
)
--
, bt_filters as ( 
    -- список фильтров, которые выданы на заклинание
    -- получаю значения фильтров выданых на заклинание, разрешение не учитывается
    select t.key as filter_code,
           t.value as filter_item_list
      from json_each((
             select concat('{', br.filters, '}') as filters
               from filter ft
                    left join c_buckwheat_record br on br.id = ft.buckwheat_id
           )) t
)
--
, ft_values as (
    select bf.filter_code,
           '' as short_list,
           (select string_agg(ft_item.name, ', ') as v
              from json_each(concat('[', bf.filter_item_list, ']')) t
                   left join c_buckwheat_filter_item ft_item on ft_item.id = t.value
           ) as list 
      from bt_filters bf
     where bf.filter_code <> 'components'
      
     union all

    select 'components' as filter_code,
           string_agg(case when t.value isnull then '.' else components.short_name end, '') as short_list,
           string_agg(case when t.value notnull then components.name end, ', ') as list
      from (select ft_item.id,
                   substring(ft_item.name, 1, 1) as short_name,
                   ft_item.name
              from c_buckwheat_filter ft
                   left join c_buckwheat_filter_item ft_item on ft_item.filter = ft.id
                        and ft_item.value <> 'discard'
             where ft.code = 'components'
             order by ft_item.ord
            ) components
            left join json_each((
                        select concat('[', bf.filter_item_list, ']')
                          from bt_filters bf 
                         where bf.filter_code = 'components'
                 )) t on cast(t.value as integer) = components.id
)
--
select fl.id,
       fl.code as code,
       fl.name as name,
       bf.filter_item_list,
       ft_v.short_list,
       ft_v.list
  from filter_list fl
       left join bt_filters bf on bf.filter_code = fl.code
       left join ft_values ft_v on ft_v.filter_code = fl.code
*/