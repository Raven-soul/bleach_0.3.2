import db from '@/lib/ControllerDB/db_connection';

export const getKidoGridInfo = () => {
    // получаю информацию о:
    // - количестве элементов таблицы
    // - названии последнего добавленного элемента
    // - тип элемента.. не нужен!
    const sql = `
        select (    select count(t.id) as val 
                      from c_buckwheat_record t
                     where t.show = 1
               ) as grid_length,
               kido.name as last_name
          from c_buckwheat_record kido
         where kido.show = 1
         order by kido.id desc
         limit 1
    `;
    return db.prepare(sql).all()[0];
};

/*
*   getBuckwheatListByType - функция возвращает полный список карточек грида, может выбирать по конкретному типу
*       функция нужна для инструмента изменения карточки, в таблицу
*/

export const getBuckwheatListByType = (type = '') => {
    const sql = `
with filter as (
    select cast('${type}' as varchar) as type_synonim
)
--
select record.id,
       record.name,
       record.edited,
       substring(
            record.name, 
            instr(record.name, '[') + 1, 
            instr(record.name, ']') - (instr(record.name, '[') + 1)
       ) as latin_name
 
  from filter ft 
       left join c_buckwheat_record record on record.show = 1
       left join c_buckwheat_type b_type on b_type.id = record.buckwheat_type 
 where 1=1
       and case when ft.type_synonim <> '' then b_type.synonim = ft.type_synonim else 1=1 end
 order by record.id desc
    `;
    return db.prepare(sql).all();
};