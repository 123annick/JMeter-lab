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

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 2000, 4000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 2000, 4000, "T01 Open home page"], "isController": true}, {"data": [1.0, 2000, 4000, "T06 Checkout"], "isController": true}, {"data": [1.0, 2000, 4000, "T04 View product details"], "isController": true}, {"data": [1.0, 2000, 4000, "05 GET cart page"], "isController": false}, {"data": [1.0, 2000, 4000, "04 GET product details"], "isController": false}, {"data": [1.0, 2000, 4000, "T05 Add to cart"], "isController": true}, {"data": [1.0, 2000, 4000, "06a GET checkout information"], "isController": false}, {"data": [1.0, 2000, 4000, "06b GET checkout overview"], "isController": false}, {"data": [1.0, 2000, 4000, "03 GET product list"], "isController": false}, {"data": [1.0, 2000, 4000, "06c GET checkout complete"], "isController": false}, {"data": [1.0, 2000, 4000, "01 GET home page"], "isController": false}, {"data": [1.0, 2000, 4000, "02 GET products page after login"], "isController": false}, {"data": [1.0, 2000, 4000, "T03 Search product (browse list)"], "isController": true}, {"data": [1.0, 2000, 4000, "T02 Login"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 10969, 0, 0.0, 164.98641626401619, 88, 1882, 103.0, 422.0, 616.0, 862.2999999999993, 36.84470405664592, 956.308146519546, 9.390307654664454], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Open home page", 1461, 0, 0.0, 532.7980835044492, 0, 1882, 455.0, 847.0, 879.0, 979.039999999999, 4.87713687696329, 905.952132479904, 3.459854587212621], "isController": true}, {"data": ["T06 Checkout", 1328, 0, 0.0, 314.9081325301206, 189, 579, 307.0, 337.0, 366.0, 527.71, 4.804022645468193, 20.05498368174254, 2.7047462276394088], "isController": true}, {"data": ["T04 View product details", 1395, 0, 0.0, 105.7870967741935, 0, 328, 102.0, 113.0, 127.20000000000005, 301.03999999999996, 4.858764933300825, 6.721723462914911, 0.915967393812476], "isController": true}, {"data": ["05 GET cart page", 1360, 0, 0.0, 104.25294117647049, 89, 297, 102.0, 112.0, 122.0, 168.7800000000002, 4.806740747024062, 6.717291106690206, 0.8449348969378234], "isController": false}, {"data": ["04 GET product details", 1381, 0, 0.0, 106.85952208544526, 88, 328, 102.0, 113.0, 127.89999999999986, 301.18000000000006, 4.842980133611545, 6.767807064359735, 0.9222471934123547], "isController": false}, {"data": ["T05 Add to cart", 1380, 0, 0.0, 102.74202898550715, 0, 297, 102.0, 111.0, 121.95000000000005, 168.3800000000001, 4.848791491425017, 6.677852184108261, 0.8399740695063719], "isController": true}, {"data": ["06a GET checkout information", 1343, 0, 0.0, 103.91213700670136, 88, 248, 102.0, 113.0, 122.0, 152.67999999999984, 4.810930089269083, 6.723212810444697, 0.9067475656532548], "isController": false}, {"data": ["06b GET checkout overview", 1328, 0, 0.0, 103.90512048192778, 89, 317, 102.0, 111.10000000000014, 117.54999999999995, 154.71000000000004, 4.802024950280239, 6.710864756599168, 0.9050691556680528], "isController": false}, {"data": ["03 GET product list", 1395, 0, 0.0, 113.17347670250889, 89, 581, 102.0, 117.40000000000009, 183.4000000000001, 323.0799999999999, 4.85709013296937, 6.787382919537689, 0.8775016353509117], "isController": false}, {"data": ["06c GET checkout complete", 1311, 0, 0.0, 108.48588863463016, 88, 383, 102.0, 112.0, 132.39999999999986, 318.75999999999976, 4.8236835133782705, 6.741229075755012, 0.9091512871894593], "isController": false}, {"data": ["01 GET home page", 1442, 0, 0.0, 539.8183079056868, 215, 1882, 457.0, 847.0, 879.0, 980.5599999999995, 4.8436560533944215, 911.5879155746467, 3.481377788377241], "isController": false}, {"data": ["02 GET products page after login", 1409, 0, 0.0, 116.62100780695523, 89, 571, 102.0, 125.0, 298.0, 330.8000000000002, 4.824995462655083, 6.742348072784149, 0.8717032818273343], "isController": false}, {"data": ["T03 Search product (browse list)", 1409, 0, 0.0, 112.0496806245563, 0, 581, 102.0, 117.0, 176.0, 323.0, 4.826714442803947, 6.677916876843418, 0.8633494013281173], "isController": true}, {"data": ["T02 Login", 1438, 0, 0.0, 114.26981919332391, 0, 571, 102.0, 123.10000000000014, 297.04999999999995, 330.2199999999998, 4.862954633841159, 6.65834945828613, 0.8608432865947482], "isController": true}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 10969, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
