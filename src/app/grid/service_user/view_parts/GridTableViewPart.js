'use client';

import $ from "jquery"

import Link from 'next/link'
import { Icon } from '@/components/page_part/service_server/fontawesome'

/*
* View для вывода элементов грида с их параметрами и изображениями в сам грид
*/

export function GridData({grid}){
    if(grid == null) return(<></>)
    else return (
        <div className="grid-abilities-data">
            {grid.map((element)=>{
                return(
                    <div className="grid-abilities-item px-1" id={element.record_type + '_' + element.id} key={element.record_type + '_key_' + element.id}>
                         <Link href={element.link + '/' + element.id} className="abilities-info-block">
                            <div hidden className={'name'} value={element.name}></div>
                            {element.filters.map(filter =>{
                                return(
                                    <div key={'key_' + filter.name + '_' + filter.filter_item_list} hidden
                                         className={filter.code}      
                                         value={filter.value}>
                                    </div>
                                )
                            })}
                            <div className="row abilities-info-block-data">
                                <div className="col left-align-data">  
                                    {element.filters.map(filter =>{
                                        if(filter.position_id == 1) {
                                            return(
                                                <span className="level" key={'filter_' + filter.id + '_position_1'}>
                                                    <span className="gray-font">
                                                        [</span>{filter.list_value}<span className="gray-font">]
                                                    </span>
                                                </span>
                                            );
                                        }
                                    })} 
                                    {element.filters.map(filter =>{
                                        if(filter.position_id == 2) {
                                            return(<span key={filter.id + '_position_2'}><Icon name={filter.logo}/></span>);
                                        }
                                    })} 

                                    <span className="name">{element.name}</span>                              
                                </div>
                                <div className="col-auto components">
                                    {element.info.map(info =>{ //position_id == 4
                                        return(<span key={info.id + '_position_4'}><Icon name={info.logo}/></span>);
                                    })}
                                    {element.filters.map(filter =>{
                                        if(filter.position_id == 5) {
                                            return(<span key={filter.id + '_position_5'}>{filter.show_value}</span>);
                                        }
                                    })}
                                </div>
                            </div>
                            <hr className="abilities-hr-gradient"/>
                        </Link>
                    </div>
                )
            })}
        </div>
    )
}