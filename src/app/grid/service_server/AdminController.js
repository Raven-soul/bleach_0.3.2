import { getPageName } from "../../../components/page_part/service_repository/BaseRepository";
import { 
    getKidoGridInfo,
    getBuckwheatListByType
} from "../service_repository/EditRepository";
import { 
    getFilterList,
    getFilterItems,
    getBoolFiltersGroup
} from "./../service_repository/FilterRepository";

export function GetPostData(code, type){
    /*
    *   page_name - переменная содержит название для страницы сайта
    */
    let _page_name = getPageName(type);

    /*
    *   blist - полный список карточек для таблицы на странице изменений карточек
    */
    let _blist = getBuckwheatListByType(code);

    /*
    *   info - кородкая сводка последних изменений в базе по конкретной таблице
    */
    let _info = getKidoGridInfo();    
    
    //------------------------------------------

    /*
    *   paramList - содержит поля фильтров с выпадающими списками для этого типа карточек
    */
    let _paramList = getFilterList(code, 'value');
    
    for(let i = 0; i<_paramList.length; i++){
        _paramList[i]['content'] = getFilterItems(_paramList[i].id, _paramList[i].item_type, false);
    }
    
    //------------------------------------------

    /*
    *   radioList - содержит набор фильтров с выбором значения true или false для этого типа карточек
    */
    let _radioList = getFilterList(code, 'radio');

    for(let i = 0; i<_radioList.length; i++){
        _radioList[i]['content'] = getFilterItems(_radioList[i].id, _radioList[i].item_type, false);
    }

    //------------------------------------------

   /*
    *   radioAllList - переменная содержит список из фильтов двух разных типов, 
    *       это одинарные булевые фильтры и фильтры с вариантом выбора
    *       только для данного типа карточек
    */
    let _radioAllList = [];

    let _boolList = getBoolFiltersGroup();
    let _boolElementList = getFilterList(code, 'bool');

    if(_boolElementList.length == 0){
        _radioAllList = _radioList;
    } 
    else {
        _boolList[0]['content'] = _boolElementList;
        _radioAllList = _boolList.concat(_radioList);
    }

    return {
        blist: _blist,
        page_name: _page_name,
        info: _info,
        paramList: _paramList,
        radioList: _radioAllList,
    }
}