import db from '@/lib/ControllerDB/db_connection';

/*
*    buckwheat_type - тип карточки, нужен для получения списка выданных на карточку параметров
*    order_filter - указывается id фильтра. по которому будут отфильтрованы карточки, если null, то по названию
*    show_bookmark - указывает, нужно ли отображать флажок с отсутствием условий в карточке
* 
*    по рузельтату получаю массив доступных карточек указанного типа с рядом параметров
*/

export const getBuckwheatList = (buckwheat_type = 'kido', order_filter = null, show_bookmark = 0) => {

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

/*
*    getBuckwheatFilters - функция получает значения фильтров, заданных карточке грида
*         функция получает все фильтры которые выданы на данный тип карточки!!
*         если фильтр выдан, а карточка не имеет требуемого параметра, то будет взято как "Параметр": null
*/

export const getBuckwheatFilters = (buckwheat_id) => {
     // вывожу все фильтры доступные конкретному заклинанию
    const sql = `
with filter as (
    select cast(${buckwheat_id} as integer) as buckwheat_id
)
--
, filter_list as ( 
    -- Разрешение
    -- список фильтров, которые выданы на карточку
    -- спрашиваю о разрешении использовать фильтры, значение не учитывается
    select bf.id,
           bf.code,
           bf.name,
           bf.item_type,
           bf.form_order,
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
, has_bool as (
-- проверка на то, есть ли в пуле фильтров какой нибудь фильтр, с типом 'bool'
    select 1 as val
      from filter_list fl
     where fl.item_type = 'bool'
     limit 1
)
--
, bt_filters as ( 
-- Наличие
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
-- получаю список всех фильтров и их значения, которые есть у карточки, и на которые выдано разрешение у данного типа карточки
    select bf.filter_code,
           null as short_list,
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
     where 1=1
           and bf.filter_code <> 'components'
      
     union all

-- отдельно выделяю блок с компонентами, он компануется самостоятельно, плюс собирается в строку на вывод 'ВСМВ'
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
select *
  from (
    select fl.id,
           fl.code as code,
           fl.name as name,
           fl.position_id,
           fl.item_type,
           fl.form_order,
           case when fl.item_type <> 'bool' then bf.filter_item_list 
                else (select 1
                        from bt_filters bf
                             left join json_each(concat('[', bf.filter_item_list, ']')) t on 1=1
                       where 1=1
                             and bf.filter_code = 'unary'
                             and fl.id = t.value
                     )
           end as value,
           ft_v.short_list as show_value,
           ft_v.list as list_value,
           ft_v.logo
           
      from filter_list fl
           left join bt_filters bf on bf.filter_code = fl.code
           left join ft_values ft_v on ft_v.filter_code = fl.code
           
     union all
     
-- фильтр 'unary' содержит в себе все булевы фильтры на карточке, но в общем пуле фильтров он не числится, 
-- так как специального разрешения на него нет у типа карточки. Его отдельный вывод тут требуется для 
-- осуществления фильтрации арточки в гриде
     select 0 as id,
            'unary' as code,
            'Группа логических фильтров' as name,
            null as position_id,
            'unary' as item_type,
            null as form_order,
            bf.filter_item_list as value,
            null as show_value,
            null as list_value,
            null as logo
            
       from has_bool hb
            inner join bt_filters bf on bf.filter_code = 'unary'
      where hb.val notnull
  ) t
 order by t.form_order
     `;
     return db.prepare(sql).all();
};

/*
*    getBuckwheatInfoParams - требуется для получения информационных параметров карточек грида.
*         данные параметры не учавствуют в фильтрации карточки, но несут какую то информационную нагрузку для пользователя
*/

export const getBuckwheatInfoParams = (buckwheat_id) => {
     // вывожу все фильтры доступные конкретному заклинанию
    const sql = `
with filter as (
    select cast(${buckwheat_id} as integer) as buckwheat_id
)
--
select info_filter_item.id,
       info_filter_item.name,
       info_filter_item.logo
  from filter ft
       inner join c_buckwheat_record record on record.id = ft.buckwheat_id
       inner join c_buckwheat_type record_type on record_type.id = record.buckwheat_type
             and record_type.info notnull
       inner join c_buckwheat_filter info_filter on info_filter.code = 'record_info'
       --       
       inner join json_each((concat('["', replace(record_type.info, ',', '","'), '"]'))) synonim_list on 1=1
       inner join c_buckwheat_filter_item info_filter_item on 1=1
             and info_filter_item.filter = info_filter.id
             and info_filter_item.synonim = synonim_list.value
             and case info_filter_item.synonim
                      when 'book_mark' then record.requirements isnull
                      else 1=0
                 end
     `;
     return db.prepare(sql).all();
};

/*
*    getBuckwheatItem - функция возвращает одну карточку из таблицы по запрошенному id
*/

export const getBuckwheatItem = (buckwheat_id) => {
     
    const sql = `
with filter as (
    select cast(${buckwheat_id} as integer) as buckwheat_id
)
--
select record.id,
       record.name,
       record.requirements,
       record.material_data,
       record.value,
       record.value_eng,
       b_type.id as record_type_id,
       b_type.synonim as record_type
       --
  from filter ft
       inner join c_buckwheat_record record on record.id = ft.buckwheat_id
             and record.show = 1
       inner join c_buckwheat_type b_type on b_type.id = record.buckwheat_type
    `;
     
    return db.prepare(sql).all()[0];
}