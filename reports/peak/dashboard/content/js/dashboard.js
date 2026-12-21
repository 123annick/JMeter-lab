/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.98557622962642, "KoPercent": 0.014423770373575652};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9998367613450865, 2000, 4000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9989169675090253, 2000, 4000, "T01 Open home page"], "isController": true}, {"data": [1.0, 2000, 4000, "T06 Checkout"], "isController": true}, {"data": [1.0, 2000, 4000, "T04 View product details"], "isController": true}, {"data": [1.0, 2000, 4000, "05 GET cart page"], "isController": false}, {"data": [1.0, 2000, 4000, "04 GET product details"], "isController": false}, {"data": [1.0, 2000, 4000, "T05 Add to cart"], "isController": true}, {"data": [1.0, 2000, 4000, "06a GET checkout information"], "isController": false}, {"data": [1.0, 2000, 4000, "06b GET checkout overview"], "isController": false}, {"data": [1.0, 2000, 4000, "03 GET product list"], "isController": false}, {"data": [1.0, 2000, 4000, "06c GET checkout complete"], "isController": false}, {"data": [0.9989015012815818, 2000, 4000, "01 GET home page"], "isController": false}, {"data": [1.0, 2000, 4000, "02 GET products page after login"], "isController": false}, {"data": [1.0, 2000, 4000, "T03 Search product (browse list)"], "isController": true}, {"data": [1.0, 2000, 4000, "T02 Login"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 20799, 3, 0.014423770373575652, 163.68637915284407, 88, 2901, 103.0, 420.90000000000146, 529.6500000000051, 842.9900000000016, 69.92059596727022, 1812.7658162245853, 17.813564197252795], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Open home page", 2770, 3, 0.10830324909747292, 528.3407942238276, 0, 2901, 456.0, 844.0, 869.0, 930.5799999999999, 9.220823749113704, 1710.9593128551433, 6.534156161474267], "isController": true}, {"data": ["T06 Checkout", 2508, 0, 0.0, 311.7655502392355, 188, 573, 307.0, 332.0, 347.0, 514.0, 9.126637554585152, 38.07268922852984, 5.134408831422853], "isController": true}, {"data": ["T04 View product details", 2647, 0, 0.0, 104.43332074046091, 0, 333, 102.0, 113.0, 121.0, 223.0, 9.210544629560037, 12.751417916501387, 1.7373955788863837], "isController": true}, {"data": ["05 GET cart page", 2584, 0, 0.0, 103.60681114551073, 88, 444, 102.0, 111.0, 117.0, 144.1500000000001, 9.213435070954858, 12.876864125008915, 1.6195491335662842], "isController": false}, {"data": ["04 GET product details", 2622, 0, 0.0, 105.42906178489704, 88, 333, 102.0, 113.0, 121.0, 223.0, 9.19867668160019, 12.856411857197736, 1.7517011258906614], "isController": false}, {"data": ["T05 Add to cart", 2621, 0, 0.0, 102.14498283098055, 0, 444, 101.0, 111.0, 117.0, 144.0, 9.204920997826079, 12.683353219966357, 1.5952108773297653], "isController": true}, {"data": ["06a GET checkout information", 2548, 0, 0.0, 103.09379905808485, 88, 370, 102.0, 111.0, 116.0, 137.03999999999905, 9.176129099637349, 12.82457619374309, 1.7294852697558674], "isController": false}, {"data": ["06b GET checkout overview", 2508, 0, 0.0, 103.45733652312597, 89, 308, 102.0, 111.0, 117.0, 139.0, 9.16147650271228, 12.80392210302095, 1.7267235986557323], "isController": false}, {"data": ["03 GET product list", 2648, 0, 0.0, 113.47620845921438, 88, 355, 102.0, 117.0, 182.64999999999918, 322.50999999999976, 9.199811000861613, 12.857913454072168, 1.6620752296478503], "isController": false}, {"data": ["06c GET checkout complete", 2470, 0, 0.0, 106.86032388663969, 88, 333, 102.0, 113.0, 123.0, 303.28999999999996, 9.153029764022293, 12.792051015171054, 1.725131586383108], "isController": false}, {"data": ["01 GET home page", 2731, 3, 0.10984987184181619, 535.8857561332852, 218, 2901, 457.0, 844.8000000000002, 869.0, 931.3599999999997, 9.18088117633612, 1727.8753010323028, 6.598758345491586], "isController": false}, {"data": ["02 GET products page after login", 2688, 0, 0.0, 115.4278273809524, 88, 377, 102.0, 119.0, 297.0, 325.0, 9.216400255096792, 12.881133069921894, 1.665072311711823], "isController": false}, {"data": ["T03 Search product (browse list)", 2687, 0, 0.0, 111.82917752139925, 0, 355, 102.0, 117.0, 171.79999999999882, 322.1199999999999, 9.216321154664069, 12.694029611976415, 1.6408908224374716], "isController": true}, {"data": ["T02 Login", 2724, 0, 0.0, 113.90234948604989, 0, 377, 102.0, 118.0, 296.0, 325.0, 9.288084042839753, 12.809761300246523, 1.6558464806549396], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 2,901 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 33.333333333333336, 0.004807923457858551], "isController": false}, {"data": ["The operation lasted too long: It took 2,781 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 33.333333333333336, 0.004807923457858551], "isController": false}, {"data": ["The operation lasted too long: It took 2,056 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 33.333333333333336, 0.004807923457858551], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 20799, 3, "The operation lasted too long: It took 2,901 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,781 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,056 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["01 GET home page", 2731, 3, "The operation lasted too long: It took 2,901 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,781 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,056 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
