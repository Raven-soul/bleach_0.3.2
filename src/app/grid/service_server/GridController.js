import { 
    getPageName,
    getMenuLink
} from "@/components/page_part/service_repository/BaseRepository";
import { 
    getFilterList,
    getFilterItems
} from "./../service_repository/FilterRepository";
import { 
    getBuckwheatList,
    getBuckwheatFilters,
    getBuckwheatInfoParams
} from "./../service_repository/GridRepository";

export function GetGridData(code){
    let _page_name = getPageName(code);

    /*
    *   grid - данные грида, здесь собираются все карточки заклинаний, предысторий, способностей
    *   grid.filters - это параметры карточки, нужны для фильтрации и отображении на представлении карточки
    *   grid.link - это ссылка для открытии страницы представления катрочки
    */

    let _grid = getBuckwheatList(code);
    
    for(let i = 0; i<_grid.length; i++){
        _grid[i]['filters'] = getBuckwheatFilters(_grid[i].id);
        _grid[i]['info'] = getBuckwheatInfoParams(_grid[i].id);
        _grid[i]['link'] = getMenuLink(code);
    }

    /*
    *   filters - Фильтры, они нужны для фильтрации всего грида по параметрам карточек
    *   filters.content - это содержимое фильтров, выпадающие списки и списки выбора
    */

    let _filters = getFilterList(code);

    for(let i = 0; i<_filters.length; i++){
        _filters[i]['content'] = getFilterItems(_filters[i].id, _filters[i].item_type);
    }

    return {
        page_name: _page_name,
        grid: _grid,
        filters: _filters
    }
}