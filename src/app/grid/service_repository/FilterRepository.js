import db from '@/lib/ControllerDB/db_connection';

/*
*    getFilterList - получает полный список фильтров, выданных на тип карточки
*         требуется для любого грида, который работает с карточками
*    
*    synonim - синоним типа карточки
*    type - позволяет вывести фильтры конкретного типа, если пусто - то выведет все
*/

export const getFilterList = (synonim = 'kido', type = '') => {
    const sql = `
select row_number() over (order by ft.form_order) as row_num,
       ft.id,
       ft.code,
       ft.name,
       ft.short_name,
       ft.item_type,
       ft.form_order,
       ft.show
  from (select value --список фильтров, которые выданы на карточку
          from json_each((
                        select json(concat('["', replace(tp.filters, ',', '","'), '"]'))
                          from c_buckwheat_type tp
                         where tp.synonim = '${synonim}'
                    ))
       ) fl
       inner join c_buckwheat_filter ft on ft.code = fl.value
             and ft.show = 1
             and case '${type}' 
                      when 'radio' then ft.item_type = 'radio'
                      when 'value' then ft.item_type = 'value'
                      when 'bool' then ft.item_type = 'bool'
                      else 1 = 1
                 end 
                                  
     `;
    return db.prepare(sql).all();
};

/*
*    getFilterItems - функция получает содержимое фильтра
*         работает для типов value, radio и bool
*         
*    filter_id - id фильтра
*    filter_type - тип фильтра, принимает bool или любое другое значение
*    show_discard - показывать вариант выбора "Отменить фильтр"
*/

export const getFilterItems = (filter_id = 1, filter_type = '', show_discard = true) => {
     // заполнение фильтров значениями
    const sql = `
with filter as (
    select cast(${filter_id} as integer) as filter_id,
           cast('${filter_type}' as varchar) as filter_type,
           cast('${(show_discard)? '1': '0'}' as varchar) as show_discard
)

select tt.id,
       tt.name,
       tt.value
  from filter ft 
       left join (
            select case when ft_item.value = 'discard'
                        then ft_item.value
                        else ft_item.id
                   end as id,
                   ft_item.name,
                   ft_item.value,
                   ft_item.ord,
                   'other' as filter_type 
              from filter ft
                   inner join c_buckwheat_filter_item ft_item on ft_item.filter = ft.filter_id
                         and ft_item.show = 1
                   
             union all
             
            select t.id,
                   t.name,
                   t.value,
                   t.ord,
                   'bool' as filter_type 
              from (
                        select 'discard' as id, 'Отменить фильтр' as name, 'discard' as value, null as ord union all
                        select 'false' as id, 'Нет' as name, 'false' as value, 1 as ord union all
                        select 'true' as id, 'Да' as name, 'true' as value, 2 as ord
                   ) t
       ) tt

 where 1 = 1
       and case when ft.filter_type = 'bool' 
                then tt.filter_type = 'bool'
                else tt.filter_type <> 'bool'
           end
       and case when ft.show_discard = '0'
                then not tt.value in ('discard')
                else 1 = 1
           end
 order by tt.ord
     `;
    return db.prepare(sql).all();
};

/*
*    getBoolFiltersGroup - небольшая заглушка, нужна для вкладки добавления карточки в систему
          она отделяет все bool фильтры в отдельное поле
*/

export const getBoolFiltersGroup = () => {
    const sql = `
select 'bool_list' as id,
       'Определение' as name,       
       'unary' as code,
       'bool' as item_type
     `;
    return db.prepare(sql).all();
};
