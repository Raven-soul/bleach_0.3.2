'use client';

import $ from "jquery"

import { BaseView } from "@/components/page_part/service_user/BasePageView";
/*
*   базовый шаблон для страниц после layout, 
*       то есть общие черты всех страниц сайта, меняется только наполнение
*/
import { EditFormView } from "./view_parts/AdminEditViewPart";


export function PageView({postData}){
    return(
        <BaseView page={AddView(postData.blist, postData.paramList, postData.radioList)} page_name={postData.page_name}/>
    );
}

function AddView(blist, paramList, radioList){
    return (
        <div className="col">
            <div className="main-brown-data-area">
                <div className="main-content-block container">
                    <div className="row-2">
                        <div className="col form-area">
                            <div className="row">
                                <div className="col-3">
                                    <div className='armament_update_area'>
                                        <table className="armament_update" key={'armament_table'}>
                                            <thead>
                                                <tr>
                                                    <th>id</th>
                                                    <th>name</th>
                                                </tr>
                                            </thead>  
                                            <tbody>
                                                {blist.map((element) => {
                                                    return(
                                                        <TableRow key={'armament_table_row' + element.id}
                                                            element_id={element.id} 
                                                            element_name={element.name} 
                                                            element_edited={element.edited}
                                                        />
                                                    )
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className="col-9">
                                    <EditFormView 
                                        info={null} 
                                        paramList={paramList} 
                                        radioList={radioList} 
                                        edit_type={'update'}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>                                
                </div>
            </div>
        </div>
    );
}

export function TableRow({element_id, element_name, element_edited}){
    var edited = element_edited == 1? 'row_edited' : ''

    return (
        <tr key={'tr_' + element_id + '_' + element_name} 
            className={edited} 
            id={"t_row_" + element_id}
            onClick={(async ()=>{
                let buckwheat = await fetch_data(element_id).then((res)=>{
                    return res
                });
                formRefresh(buckwheat);
            })} 
        >
            <td key={'td_element_id' + element_id}>{element_id}</td>
            <td key={'td_element_name' + element_id}>{element_name}</td>
        </tr>
    )
}

export default async function fetch_data(id) {
    let response = await fetch('/api/new_admin/buckwheat',{
            method: 'POST',
            headers: {  
                'Content-Type': 'application/json',  
            },
            body: JSON.stringify({  
                buckwheat_id: id
            })
        });
    let result = await response.json();

    // console.log('fetch_answer');
    // console.log(result);
    return result;
}

//#region formRefresh

function formRefresh(buckwheat){
    formClear();

    $('#buckwheat_id').val(buckwheat.id);
    $('#buckwheat_type').val(buckwheat.record_type_id);

    for(let i = 0; i<buckwheat.filters.length; i++){
        switch(buckwheat.filters[i].item_type) {
            case 'value':
                $(`#${buckwheat.filters[i].code} option[value="${'value_' + buckwheat.filters[i].value}"]`).prop('selected', true);
                break
            case 'radio':
                var components = buckwheat.filters[i].value.split(',');
                components.forEach(value => {
                    $('input#radio_' + value).prop('checked', true);  
                });
                break            
            case 'unary':
                var unary = buckwheat.filters[i].value.split(',');
                unary.forEach(value => {
                    $('input#bool_' + value).prop('checked', true);  
                });
                break
        }
    }

    $('#material_data').val(buckwheat.material_data);
    $('#name').val(buckwheat.name);
    $('#requirements').val(buckwheat.requirements);
    $('#translate').val(buckwheat.value_eng);
    $('#data').val(buckwheat.value);
}

function formClear(){
    //id
    $('#buckwheat_id').val('');
    $('#buckwheat_type').val('');

    //checkbox
    $("input.filter_checkbox").prop('checked', false);

    //select
    $("select.param_select").prop('selected', false);       

    //text
    $('#material_data').val('');
    $('#name').val('');
    $('#requirements').val('');
    $('#translate').val('');
    $('#data').val('');
}

//#endregion
