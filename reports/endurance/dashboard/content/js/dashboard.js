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

    var data = {"OkPercent": 99.97934012354607, "KoPercent": 0.020659876453938804};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.999764256583135, 2000, 4000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9983633387888707, 2000, 4000, "T01 Open home page"], "isController": true}, {"data": [1.0, 2000, 4000, "T06 Checkout"], "isController": true}, {"data": [1.0, 2000, 4000, "T04 View product details"], "isController": true}, {"data": [1.0, 2000, 4000, "05 GET cart page"], "isController": false}, {"data": [1.0, 2000, 4000, "04 GET product details"], "isController": false}, {"data": [1.0, 2000, 4000, "T05 Add to cart"], "isController": true}, {"data": [1.0, 2000, 4000, "06a GET checkout information"], "isController": false}, {"data": [1.0, 2000, 4000, "06b GET checkout overview"], "isController": false}, {"data": [1.0, 2000, 4000, "03 GET product list"], "isController": false}, {"data": [1.0, 2000, 4000, "06c GET checkout complete"], "isController": false}, {"data": [0.9983590416803413, 2000, 4000, "01 GET home page"], "isController": false}, {"data": [1.0, 2000, 4000, "02 GET products page after login"], "isController": false}, {"data": [1.0, 2000, 4000, "T03 Search product (browse list)"], "isController": true}, {"data": [1.0, 2000, 4000, "T02 Login"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 48403, 10, 0.020659876453938804, 154.69229180009458, 85, 4601, 98.0, 398.0, 593.0, 673.0, 26.930742207538586, 673.1825310965766, 6.784872801858773], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["T01 Open home page", 6110, 10, 0.16366612111292964, 524.5011456628482, 0, 4601, 447.0, 694.0, 837.0, 1269.0, 3.3951838400362746, 639.2385837030204, 2.433898104476086], "isController": true}, {"data": ["T06 Checkout", 6022, 0, 0.0, 299.11507804716007, 183, 1520, 293.0, 317.0, 328.0, 513.539999999999, 3.3923530661024386, 14.312754231956225, 1.9168630476168746], "isController": true}, {"data": ["T04 View product details", 6071, 0, 0.0, 99.87300280019798, 0, 663, 97.0, 106.0, 110.0, 169.27999999999975, 3.3929564437390147, 4.766246316635882, 0.6449489358937458], "isController": true}, {"data": ["05 GET cart page", 6041, 0, 0.0, 99.47078298294996, 85, 891, 97.0, 106.0, 110.0, 139.57999999999993, 3.3902090806646403, 4.7710734187769654, 0.5959351899605814], "isController": false}, {"data": ["04 GET product details", 6060, 0, 0.0, 100.05412541254101, 86, 663, 97.0, 106.0, 110.0, 169.39000000000033, 3.3933668078329657, 4.775475423078926, 0.6461977807885042], "isController": false}, {"data": ["T05 Add to cart", 6060, 0, 0.0, 99.15891089108928, 0, 891, 97.0, 106.0, 110.0, 139.39000000000033, 3.393545431789457, 4.760795165163744, 0.5946513755058819], "isController": true}, {"data": ["06a GET checkout information", 6027, 0, 0.0, 98.92483822797409, 86, 817, 97.0, 105.0, 109.0, 130.72000000000025, 3.3907783431262897, 4.771846630994201, 0.6390822463118886], "isController": false}, {"data": ["06b GET checkout overview", 6022, 0, 0.0, 99.46944536698803, 86, 1226, 97.0, 106.0, 110.0, 137.0, 3.391397833717883, 4.772741199936474, 0.6391990057690932], "isController": false}, {"data": ["03 GET product list", 6071, 0, 0.0, 103.03146104430866, 86, 845, 97.0, 107.0, 114.0, 311.27999999999975, 3.392764932971796, 4.774607233914405, 0.6129506958982249], "isController": false}, {"data": ["06c GET checkout complete", 6010, 0, 0.0, 100.91996672212991, 85, 775, 97.0, 106.0, 110.0, 288.0, 3.389711970364555, 4.770402269555987, 0.6388812600394131], "isController": false}, {"data": ["01 GET home page", 6094, 10, 0.16409583196586808, 525.8774204135215, 206, 4601, 449.0, 696.0, 837.0, 1270.100000000004, 3.3906151067648724, 640.0544752562017, 2.437004607987252], "isController": false}, {"data": ["02 GET products page after login", 6078, 0, 0.0, 106.67736097400467, 86, 1329, 98.0, 108.0, 119.05000000000018, 324.0, 3.3904885583562323, 4.7713871187094945, 0.6125394368124052], "isController": false}, {"data": ["T03 Search product (browse list)", 6078, 0, 0.0, 102.91312931885477, 0, 845, 97.0, 107.0, 114.0, 311.21000000000004, 3.3906758088837043, 4.7661717250314215, 0.6118677689082614], "isController": true}, {"data": ["T02 Login", 6094, 0, 0.0, 106.39760420085307, 0, 1329, 98.0, 108.0, 119.0, 324.0, 3.3940898058117246, 4.763914361889952, 0.6115801018978833], "isController": true}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["The operation lasted too long: It took 3,093 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 3,617 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 2,191 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 2,146 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 3,448 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 4,601 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 3,001 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 2,402 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 3,383 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}, {"data": ["The operation lasted too long: It took 2,039 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 10.0, 0.0020659876453938807], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 48403, 10, "The operation lasted too long: It took 3,093 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 3,617 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,191 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,146 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 3,448 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["01 GET home page", 6094, 10, "The operation lasted too long: It took 3,093 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 3,617 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,191 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,146 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 3,448 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
