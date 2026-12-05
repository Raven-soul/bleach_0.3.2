'use client';

import $ from "jquery"
import Form from 'next/form'

import { BaseView } from "@/components/page_part/service_user/BasePageView";
import { AddGridValue } from "@/components/page_part/service_server/BaseUpdate"

/*
*   базовый шаблон для страниц после layout, 
*       то есть общие черты всех страниц сайта, меняется только наполнение
*/
export function PageView({blist, paramList, radioList, page_name}){    
    return(
        <BaseView page={AddView(blist, paramList, radioList)} page_name={page_name}/>
    );
}

function AddView(blist, paramList, radioList){
    return (
        <div className="col">
            <div className="main-brown-data-area">
                <div className="main-content-block container">
                    <div className="row-2">
                        <div className="col form-area">
                            <div className="hide-button-area" hidden>
                                <button className="hide-button">Hide</button>
                                <span className="hide-button-name">
                                    Изменение элемента таблицы
                                </span>
                            </div>    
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
                                    <Form action="" className="row-2 form-insert" id="add_group">{/* action={update} */}
                                        <div>
                                            <input name="buckwheat_id" id="buckwheat_id" hidden/>
                                            <input name="buckwheat_type" id="buckwheat_type" hidden/>
                                        </div>
                                        {paramList.map((param)=>{
                                            return(
                                                <div key={'type_' + param.id}>
                                                    <label htmlFor={param.code} className="col-4">{param.row_num} - {param.name}</label>
                                                    <select name={param.code} id={param.code} className="col-8">
                                                        <option value="" className="null-dt">Выберете значение</option>
                                                        {param.content.map((element)=>{
                                                            return(
                                                                <option value={param.item_type + '_' + element.id} key={param.item_type + '_' + element.id}>{element.name}</option>
                                                            )                                                    
                                                        })}
                                                    </select>
                                                </div>
                                            )
                                        })}    
                                        <div className="row-2" style={{'margin-top': '10px'}}>
                                            {radioList.map((list)=>{
                                                return(
                                                    <div className="checkbox-area" key={'check_group_' + list.id}>
                                                        <div className="col-3">
                                                            <p>{list.name}</p>
                                                        </div>
                                                        <div className="row" key={'check_' + list.id}>
                                                            {list.content.map((element)=>{
                                                                return(
                                                                    <div className="col-auto check_item" key={'check_list_' + element.id}> 
                                                                        <label htmlFor={list.item_type + '_' + element.id}>{element.name}</label>
                                                                        <input 
                                                                            type="checkbox" 
                                                                            id={list.item_type + '_' + element.id} 
                                                                            name={list.item_type + '_' + element.id}
                                                                        />
                                                                    </div>
                                                                )                                                                    
                                                            })}
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                        <div>
                                            <label htmlFor="material_data" className="col-4">Материалы: </label>
                                            <input name="material_data" id="material_data" className="col-8"/>                                            
                                        </div>                                                                                                                                     
                                        <div>
                                            <label htmlFor="name" className="col-4">Название: </label>
                                            <input name="name" id="name" className="col-8"/>                                            
                                        </div>
                                        <div>
                                            <label htmlFor="requirements" className="col-4" style={{'display': 'block'}}>Требования: </label>
                                            <textarea name="requirements" id="requirements" className="requirements"></textarea>                                            
                                        </div>
                                        <div>
                                            <label htmlFor="data" className="col-4" style={{'display': 'block'}}>Контент: </label>
                                            <textarea name="data" id="data" className="data"></textarea>                                           
                                        </div>
                                        <hr/>
                                        <div className="submit-button">
                                            <button onClick={(()=>{
                                                let formdata = $('form#add_group').serializeArray();
                                                let postdata = {};
                                                
                                                postdata['id'] = findElement('buckwheat_id', formdata);
                                                postdata['type'] = findElement('buckwheat_type', formdata);
                                                
                                                postdata['filters'] = filterBuilder(radioList, formdata) + ',' + filterBuilder(paramList, formdata);

                                                postdata['material_data'] = findElement('material_data', formdata);
                                                postdata['requirements'] = findElement('requirements', formdata);
                                                postdata['name'] = findElement('name', formdata);
                                                postdata['data'] = findElement('data', formdata);
                                                
                                                AddGridValue(postdata);
                                            })}>
                                                Добавить
                                            </button>
                                        </div>
                                    </Form>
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
    $("input.bool_checkbox").prop('checked', false);    
    $("input.radio_checkbox").prop('checked', false); 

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

//#region filterBuilder

function filterBuilder(array, formdata){
    let postdata = '';

    array.map((list)=>{
        let stroke = '';
        list.content.map((element)=>{
            let item = formdata.find(function(item) { 
                // console.log(item.value + ' === ' + (list.item_type + '_' + element.id));
                // console.log(item.value === (list.item_type + '_' + element.id));
                // console.log(
                //     'value = ' + 
                //     item.value + 
                //     ', name = ' + 
                //     item.name + 
                //     ', filter = ' + 
                //     (list.item_type + '_' + element.id)
                // );           
                return (list.item_type == 'value')? 
                    item.value === (list.item_type + '_' + element.id) : 
                    item.name === (list.item_type + '_' + element.id); });            
            if(item != undefined) {stroke += ((stroke.length > 0)? ',' : '') + element.id;}                                    
        });
        postdata += ((postdata.length > 0)? ',' : '') + '"' + list.code + '":"' + stroke + '"';
    })

    return postdata;
}

function findElement(text, formdata){
    let element = formdata.find(function(item) {                 
        return item.name === text; 
    });
    return (element != undefined)? element.value : '';
}
//#endregion