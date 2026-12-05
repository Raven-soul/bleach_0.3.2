import { PageView } from "../service_user/AdminUpdateElementView";
import { getBuckwheatListByType } from "../service_repository/EditRepository";

import { getPageName } from "../../../components/page_part/service_repository/BaseRepository";

import { 
    getFilterList,
    getFilterItems,
    getBoolFiltersGroup
} from "./../service_repository/FilterRepository";

let buckwheat_type = 'grid_edit';

export const metadata = {
  title: getPageName(buckwheat_type)
};

export default async function Page({ params }) {

    /*
    *   page_name - переменная содержит название для страницы сайта
    */
    let page_name = getPageName(buckwheat_type);

    /*
    *   blist - полный список карточек для таблицы на странице изменений карточек
    */
    let blist = getBuckwheatListByType('kido');

    //------------------------------------------

    /*
    *   paramList - содержит поля фильтров с выпадающими списками для этого типа карточек
    */
    let paramList = getFilterList('kido', 'value');
    
    for(let i = 0; i<paramList.length; i++){
        paramList[i]['content'] = getFilterItems(paramList[i].id, paramList[i].item_type, false);
    }
    
    //------------------------------------------

    /*
    *   radioList - содержит набор фильтров с выбором значения true или false для этого типа карточек
    */
    let radioList = getFilterList('kido', 'radio');

    for(let i = 0; i<radioList.length; i++){
        radioList[i]['content'] = getFilterItems(radioList[i].id, radioList[i].item_type, false);
    }

    //------------------------------------------

    /*
    *   radioAllList - переменная содержит список из фильтов двух разных типов, 
    *       это одинарные булевые фильтры и фильтры с вариантом выбора
    *       только для данного типа карточек
    */
    let radioAllList = [];

    let boolList = getBoolFiltersGroup();
    let boolElementList = getFilterList('kido', 'bool');

    if(boolElementList.length == 0){
        radioAllList = radioList;
    } 
    else {
        boolList[0]['content'] = boolElementList;
        radioAllList = boolList.concat(radioList);
    }

    //------------------------------------------

    return (
        <PageView 
            blist={blist} 
            paramList={paramList} 
            radioList={radioAllList} 
            page_name={page_name}
        />
    )
}