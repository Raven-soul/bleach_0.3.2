import db from '@/lib/ControllerDB/db_connection';

export const getPageName = (synonim = 'kido') => {
     // вывожу все доступные фильтры для этой карточки
    const sql = `
        select coalesce(
                    menu.page_title,
                    menu.name
               ) as name
          from c_menu menu
         where menu.synonim = '${synonim}'
     `;
    return db.prepare(sql).all()[0].name;
};

export const getMenuLink = (synonim) => {
    const sql = `
select menu.link       
  from c_menu menu
 where menu.synonim = '${synonim}'
    `;
    
    return db.prepare(sql).all()[0].link;
};