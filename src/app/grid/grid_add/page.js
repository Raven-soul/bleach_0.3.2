import { PageView } from "../service_user/AdminAddElementView";
import { getKidoGridInfo } from "../service_repository/EditRepository";

import { getPageName } from "../../../components/page_part/service_repository/BaseRepository";

import { 
    getFilterList,
    getFilterItems,
    getBoolFiltersGroup
} from "./../service_repository/FilterRepository";

let buckwheat_type = 'grid_add';

export const metadata = {
  title: getPageName(buckwheat_type)
};

export default async function Page({ params }) {

    let page_name = getPageName(buckwheat_type);
    let info = getKidoGridInfo();    
    
    //------------------------------------------

    let paramList = getFilterList('kido', 'value');
    
    for(let i = 0; i<paramList.length; i++){
        paramList[i]['content'] = getFilterItems(paramList[i].id, paramList[i].item_type, false);
    }
    
    //------------------------------------------

    let radioList = getFilterList('kido', 'radio');

    for(let i = 0; i<radioList.length; i++){
        radioList[i]['content'] = getFilterItems(radioList[i].id, radioList[i].item_type, false);
    }

    //------------------------------------------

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
            info={info} 
            paramList={paramList} 
            radioList={radioAllList} 
            page_name={page_name}
        />
    )
}