'use client';

import $ from "jquery"

import { Icon } from '@/components/page_part/service_server/fontawesome'
import { futer_fix } from "@/components/page_part/service_user/Load";

/*
* View для вывода списка фильтров в окно грида, и дальнейшей фильтрации элементов грида
*   так же описаны все методы фильтрации, которые используют фильтры
*/

export function FiltersData({filters}){
    if(filters == null) return(<></>)
    else return (
        <div className="filter-grid-group">
            <div className="grid-group-data"> 
                {filters.map((filter)=>{            
                    return(
                        <div className='filter-grid-group-data-item' key={'filter_' + filter.id}>            
                            <div className='col'>
                                <select name={filter.code} type={filter.item_type} id={filter.code + '_selector_id'} defaultValue={'all'} onChange={SetFilter}>
                                    <option value='all' disabled>{filter.name}</option>
                                    {filter.content.map((item)=>{
                                        return(
                                            <option value={item.id} armtype={filter.item_type} key={'filter_option_' + item.id}>{item.name}</option>
                                        )
                                    })}
                                </select>
                            </div>                                                        
                        </div>
                    )
                })}
                <div className='filter-grid-group-data-item'>
                    <div className='col'>
                        <div onClick={ResetFilters} 
                            className="filter-grid-group-button">
                            <span style={{
                                paddingLeft: "5px",
                                paddingTop: "2px",
                                verticalAlign: "bottom"
                            }}>
                                Очистить фильтры
                            </span>
                            <span className="x-lbl">
                                <Icon name={'faX'}/>
                            </span>
                        </div>
                    </div>
                </div>
            </div> 
            <div className="filter-search-item">
                <input type="text" 
                       placeholder="Поиск по названию"
                       onChange={insertSearch}
                       >
                </input>
            </div>                                                    
        </div>        
    )
}

function SetFilter (element){
    var selector = '#' + element.target.getAttribute("id");

    if($(selector + ' option:selected').val() == 'discard') {
        $(element.target).prop('selectedIndex', 0); 
    }

    FilterSearch();
    futer_fix(); 
}

function ResetFilters (){        
    $(".filter-search-item input").val('');
    $(".filter-grid-group-data-item select").prop('selectedIndex', 0);

    FilterSearch();
    futer_fix();
}

function insertSearch (){
    FilterSearch();
    futer_fix();
}

function FilterSearch(){
    let filterValues = [];
    
    let filterTagList = $(".filter-grid-group-data-item select");
    let searchTagValue = ($(".filter-search-item input").length > 0)? 
        $(".filter-search-item input").val() :
        null;

    // получаю значения фильтров
    for(let i = 0; i < filterTagList.length; i++){
        let filter = filterTagList[i];

        filterValues.push({
            name : filter.getAttribute('name'),
            type : filter.getAttribute('type'),
            value : filter.options[filter.selectedIndex].value
        });
    }

    // беру список способностей для фильтрации
    let gridItems = $(".grid-abilities-data .grid-abilities-item");

    for(let j = 0; j < gridItems.length; j++){
        //#region работа обычных фильтров
        let item = gridItems[j];
        let result = true;
        
        filterValues.forEach(filter => {
            switch (filter.type) {
                case 'value':
                    switch(filter.value){
                        case 'all': break;
                        case item.querySelector('div.' + filter.name).getAttribute('value'): break;
                        default: result = false; return;
                    }
                    break;
                case 'radio':
                    let arr = item.querySelector('div.' + filter.name).getAttribute('value').split(',');
                    
                    if(filter.value == 'all') {}
                    else if(arr != null && arr.includes( filter.value )) {}
                    else {
                        result = false;
                        return;
                    }
                    break;
                case 'bool':
                    switch(filter.value){
                        case 'all': break;
                        case 'true': 
                            if(item.querySelector('div.' + filter.name).getAttribute('value') == '1') {} 
                            else {
                                result = false; return;
                            }
                            break;
                        case 'false': 
                            if(!item.querySelector('div.' + filter.name).getAttribute('value')) {} 
                            else {
                                result = false; return;
                            }
                            break;
                        default: result = false; return;
                    }
                    break;
            }
        });
        //#endregion

        //#region строка ввода
        // применение поиска (введене с клавиатуры)
        if(searchTagValue != null && searchTagValue != ""){
            var armament_name = item.querySelector('div.name').getAttribute('value');
            if(!armament_name.toLowerCase().includes(searchTagValue.toLowerCase())){
                result = false;
            }
        }
        //#endregion

        if(result == true) { 
            $('#' + item.getAttribute('id')).show(); 
        }
        else {
            $('#' + item.getAttribute('id')).hide(); 
        }
    }

}